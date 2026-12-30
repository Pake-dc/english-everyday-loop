#!/usr/bin/env python3
"""Tạo audio/{id}.m4a cho các bài nghe (listening_p1-4.json) và câu hỏi Speaking Part 2
(speaking_p2_topics.json) bằng giọng Microsoft Edge Neural TTS (edge-tts) + ffmpeg.

Chuẩn âm thanh duy nhất của dự án — không dùng lệnh `say` của macOS nữa (giọng rè, không
chỉnh được tốc độ mượt). Mọi bài nghe mới sau này đều tạo audio bằng script này, từ đúng
transcript/script đã có trong JSON (không tự bịa transcript).

Cần: `pip install edge-tts` (đã có trong .venv), ffmpeg (`brew install ffmpeg`). Miễn phí,
không cần API key.

Chạy lại khi transcript/script trong các file JSON dưới đây thay đổi:
  ./.venv/bin/python tools/gen_audio.py
"""
import argparse
import asyncio
import json
import os
import pathlib
import re
import subprocess
import tempfile

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"
AUDIO_DIR = pathlib.Path(os.environ.get("APTIS_AUDIO_OUTPUT_DIR", str(DATA / "audio")))
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
# Mốc thời gian từng từ (giây, lấy từ WordBoundary của edge-tts) — dùng để tô sáng
# transcript theo từng từ khi phát audio. 1 file JSON / 1 audio id, cùng tên.
WORDS_DIR = pathlib.Path(os.environ.get("APTIS_WORDS_OUTPUT_DIR", str(DATA / "audio_words")))
WORDS_DIR.mkdir(parents=True, exist_ok=True)

# Giọng Edge Neural (en-GB), rõ và tự nhiên hơn giọng hệ thống macOS.
VOICE_MAIN = "en-GB-SoniaNeural"  # giọng chính, dùng cho bài 1 người nói
VOICE_MAN = "en-GB-RyanNeural"
VOICE_WOMAN = "en-GB-SoniaNeural"
VOICES_4 = [
    "en-GB-SoniaNeural",
    "en-GB-RyanNeural",
    "en-GB-LibbyNeural",
    "en-GB-ThomasNeural",
]
RATE = "-12%"  # chậm hơn tốc độ bình thường ~12%, dễ nghe khi luyện tập
RATE_SLOW = "-35%"  # bộ audio "Chậm" riêng — đọc chậm & rõ từ hơn hẳn, không phải tua lại
CONCURRENCY = 12
ITEM_CONCURRENCY = 4

semaphore = asyncio.Semaphore(CONCURRENCY)
item_semaphore = asyncio.Semaphore(ITEM_CONCURRENCY)

# Một vài bài "script" 1 người của Listening Part 1 thật ra chép lại cả đoạn hội thoại 2
# người (có nhãn người nói như "Man:"/"Woman:"/"M:"/"W:"/"Shop Assistant:"...) — nếu đọc cả
# đoạn bằng 1 giọng sẽ không phân biệt được ai đang nói. Tách theo nhãn và xen kẽ giọng.
SPEAKER_LABEL_RE = re.compile(r"\b(Man|Woman|Shop Assistant|Police Officers?|Professor|M|W):\s*")
_KNOWN_GENDER_VOICE = {"Man": VOICE_MAN, "M": VOICE_MAN, "Woman": VOICE_WOMAN, "W": VOICE_WOMAN}


def _speaker_key(label: str) -> str:
    """Số ít/số nhiều không nhất quán trong script gốc (vd "Police Officer" và
    "Police Officers" cùng chỉ 1 người) — gộp về 1 khoá để không bị tính thành 2 người
    và gán nhầm giọng khác nhau cho cùng 1 nhân vật."""
    return label[:-1] if label.endswith("s") and label not in ("Man", "Woman") else label


def split_script_by_speaker(script: str) -> list[tuple[str, str]] | None:
    """Trả về [(voice, text)] nếu script có ≥2 người nói phân biệt, ngược lại None
    (giữ nguyên hành vi 1 giọng cho các bài 1 người nói như trước)."""
    matches = list(SPEAKER_LABEL_RE.finditer(script))
    labels = {m.group(1) for m in matches}
    keys = {_speaker_key(label) for label in labels}
    if len(keys) < 2:
        return None
    voice_by_key: dict[str, str] = {}
    unused = [VOICE_MAN, VOICE_WOMAN]
    for label in labels:
        if label in _KNOWN_GENDER_VOICE:
            key = _speaker_key(label)
            v = _KNOWN_GENDER_VOICE[label]
            voice_by_key[key] = v
            if v in unused:
                unused.remove(v)
    for key in keys:
        if key not in voice_by_key:
            voice_by_key[key] = unused.pop(0) if unused else VOICE_WOMAN
    turns = []
    for i, m in enumerate(matches):
        label = m.group(1)
        start = m.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(script)
        text = script[start:end].strip()
        if text:
            turns.append((voice_by_key[_speaker_key(label)], f"{label}: {text}"))
    return turns


async def tts_to_mp3(text: str, voice: str, out_path: pathlib.Path, rate: str = RATE) -> list[dict]:
    """Lưu audio + trả về mốc thời gian từng từ (giây, tính từ đầu clip này)."""
    async with semaphore:
        meta_path = out_path.with_name(out_path.name + ".meta.jsonl")
        last_err: Exception | None = None
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
                await comm.save(str(out_path), metadata_fname=str(meta_path))
                last_err = None
                break
            except Exception as e:  # noqa: BLE001 - mạng TTS hay timeout, thử lại
                last_err = e
                await asyncio.sleep(2 * (attempt + 1))
        if last_err is not None:
            raise last_err
        words: list[dict] = []
        if meta_path.exists():
            for line in meta_path.read_text(encoding="utf-8").splitlines():
                if not line.strip():
                    continue
                m = json.loads(line)
                if m.get("type") == "WordBoundary":
                    words.append({
                        "w": m["text"],
                        "o": round(m["offset"] / 1e7, 3),
                        "d": round(m["duration"] / 1e7, 3),
                    })
            meta_path.unlink()
        return words


def wav_duration(path: pathlib.Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(out.stdout.strip())


async def build_item_audio(
    lines: list[tuple[str, str]], out_path: pathlib.Path, rate: str = RATE
) -> list[dict]:
    """lines: list of (voice, text). Ghép các dòng, nghỉ 600ms giữa người nói.
    Trả về mốc thời gian từng từ theo đúng trục thời gian của file ghép cuối cùng."""
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        mp3s = [tmp / f"line_{i}.mp3" for i in range(len(lines))]
        per_line_words = await asyncio.gather(
            *[tts_to_mp3(text, voice, mp3s[i], rate) for i, (voice, text) in enumerate(lines)]
        )
        concat_list = tmp / "list.txt"
        parts = []
        all_words: list[dict] = []
        cum = 0.0
        for i, mp3 in enumerate(mp3s):
            wav = tmp / f"line_{i}.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(mp3), "-ar", "24000", "-ac", "1", str(wav)],
                check=True, capture_output=True,
            )
            parts.append(wav)
            for w in per_line_words[i]:
                all_words.append({"w": w["w"], "o": round(cum + w["o"], 3), "d": w["d"]})
            cum += wav_duration(wav)
            if i < len(mp3s) - 1:
                silence = tmp / f"sil_{i}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                     "-t", "0.6", str(silence)],
                    check=True, capture_output=True,
                )
                parts.append(silence)
                cum += 0.6
        with open(concat_list, "w") as f:
            for p in parts:
                f.write(f"file '{p}'\n")
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-ar", "24000", "-ac", "1", "-c:a", "aac", "-b:a", "36k",
             "-movflags", "+faststart", str(out_path)],
            check=True, capture_output=True,
        )
        return all_words


SKIP_EXISTING = os.environ.get("APTIS_SKIP_EXISTING") == "1"


async def build_and_log(
    tag: str,
    lines: list[tuple[str, str]],
    out: pathlib.Path,
    words_out: pathlib.Path | None = None,
    rate: str = RATE,
) -> None:
    if SKIP_EXISTING and out.exists() and (words_out is None or words_out.exists()):
        print(tag, "-> (đã có, bỏ qua)")
        return
    async with item_semaphore:
        words = await build_item_audio(lines, out, rate)
    if words_out is not None:
        words_out.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
    print(tag, "->", out.name)


async def process_p1():
    p = DATA / "listening_p1.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for i, item in enumerate(items):
        if not item.get("script"):
            continue
        multi = split_script_by_speaker(item["script"])
        lines = multi if multi is not None else [
            (VOICE_WOMAN if i % 2 == 0 else VOICE_MAN, item["script"])
        ]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        words_out = WORDS_DIR / f"{item['id']}.json"
        tasks.append(build_and_log("l1: " + item["id"], lines, out, words_out))
        out_slow = AUDIO_DIR / f"{item['id']}_slow.m4a"
        words_out_slow = WORDS_DIR / f"{item['id']}_slow.json"
        tasks.append(build_and_log(
            "l1 chậm: " + item["id"], lines, out_slow, words_out_slow, RATE_SLOW
        ))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_p2():
    p = DATA / "listening_p2.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for item in items:
        lines = [(VOICES_4[i % 4], f"Person {'ABCD'[i]}. {sp}") for i, sp in enumerate(item["sp"])]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        words_out = WORDS_DIR / f"{item['id']}.json"
        tasks.append(build_and_log("l2: " + item["id"], lines, out, words_out))
        out_slow = AUDIO_DIR / f"{item['id']}_slow.m4a"
        words_out_slow = WORDS_DIR / f"{item['id']}_slow.json"
        tasks.append(build_and_log("l2 chậm: " + item["id"], lines, out_slow, words_out_slow, RATE_SLOW))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_p3(flip_only: bool = False):
    p = DATA / "listening_p3.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for item in items:
        for flipped in ((True,) if flip_only else (False, True)):
            # Swap the voices for every turn, preserving the text and turn order.
            lines = [
                (VOICE_MAN if (who == "M") != flipped else VOICE_WOMAN, text)
                for who, text in item["d"]
            ]
            stem = item["id"] + ("_flip" if flipped else "")
            for suffix, rate in (("", RATE), ("_slow", RATE_SLOW)):
                audio_stem = stem + suffix
                tasks.append(build_and_log(
                    "l3: " + audio_stem, lines,
                    AUDIO_DIR / f"{audio_stem}.m4a",
                    WORDS_DIR / f"{audio_stem}.json", rate,
                ))
            item["audioFlip" if flipped else "audio"] = f"audio/{stem}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_p4():
    p = DATA / "listening_p4.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for i, item in enumerate(items):
        voice = VOICE_WOMAN if i % 2 == 0 else VOICE_MAN
        out = AUDIO_DIR / f"{item['id']}.m4a"
        words_out = WORDS_DIR / f"{item['id']}.json"
        tasks.append(build_and_log("l4: " + item["id"], [(voice, item["script"])], out, words_out))
        out_slow = AUDIO_DIR / f"{item['id']}_slow.m4a"
        words_out_slow = WORDS_DIR / f"{item['id']}_slow.json"
        tasks.append(build_and_log(
            "l4 chậm: " + item["id"], [(voice, item["script"])], out_slow, words_out_slow, RATE_SLOW
        ))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_s5():
    p = DATA / "speaking_p2_topics.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for ti, item in enumerate(items):
        voice = VOICE_WOMAN if ti % 2 == 0 else VOICE_MAN
        for i, q in enumerate(item["q"], start=1):
            out = AUDIO_DIR / f"{item['id']}_c{i}.m4a"
            tasks.append(build_and_log("s5: " + out.name, [(voice, q["q"])], out))
            q["audio"] = f"audio/{item['id']}_c{i}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--p3-flip-only", action="store_true", help="Chỉ tạo audio đảo vai Nghe Part 3")
    args = parser.parse_args()
    if args.p3_flip_only:
        await process_p3(flip_only=True)
        return
    await process_p1()
    await process_p2()
    await process_p3()
    await process_p4()
    await process_s5()
    print("Xong.")


if __name__ == "__main__":
    asyncio.run(main())
