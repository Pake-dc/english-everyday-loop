#!/usr/bin/env python3
"""Sinh file nghe VSTEP (.m4a) bằng Kokoro-82M (giọng en-GB, chạy offline).

  pip install kokoro-onnx soundfile   # cần thêm ffmpeg
  Tải kokoro-v1.0.onnx và voices-v1.0.bin từ
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
  KOKORO_DIR=/thu/muc/model python3 tools/vstep/gen_audio.py

File đã có và lời thoại không đổi thì được bỏ qua (audio/manifest.json).
"""
import hashlib, importlib, json, os, pathlib, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "data" / "vstep" / "audio"
sys.path.insert(0, str(HERE / "content"))
# Mỗi đoạn hội thoại/bài nói đổi giọng để gần với đề thật.
VOICES = [("bf_emma", "bm_george"), ("bf_isabella", "bm_lewis"), ("bf_alice", "bm_daniel")]
SPEED = 0.93


def clips():
    for n in [int(x) for x in os.environ.get("TESTS", "1,2,3").split(",")]:
        m = importlib.import_module(f"test{n}")
        for part, items in ((1, m.PART1), (2, m.PART2), (3, m.PART3)):
            for i, c in enumerate(items, 1):
                yield f"t{n}_l{part}_{i}", c["script"], VOICES[(n + i) % 3]


def main():
    import numpy as np, soundfile as sf
    from kokoro_onnx import Kokoro
    base = pathlib.Path(os.environ.get("KOKORO_DIR", "."))
    tts = Kokoro(str(base / "kokoro-v1.0.onnx"), str(base / "voices-v1.0.bin"))
    OUT.mkdir(parents=True, exist_ok=True)
    mpath = OUT / "manifest.json"
    manifest = json.loads(mpath.read_text()) if mpath.exists() else {}
    for cid, script, (woman, man) in clips():
        key = hashlib.sha1(json.dumps([script, woman, man, SPEED]).encode()).hexdigest()
        dst = OUT / f"{cid}.m4a"
        if dst.exists() and manifest.get(cid, {}).get("key") == key:
            continue
        chunks = []
        for who, text in script:
            a, sr = tts.create(text, voice=woman if who == "W" else man, speed=SPEED, lang="en-gb")
            chunks += [a, np.zeros(int(sr * 0.45), dtype=a.dtype)]
        wav = dst.with_suffix(".wav")
        audio = np.concatenate(chunks)
        sf.write(wav, audio, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-ac", "1", "-c:a", "aac",
                        "-b:a", "40k", "-movflags", "+faststart", str(dst)], check=True)
        wav.unlink()
        manifest[cid] = {"key": key, "sec": round(len(audio) / sr, 1)}
        mpath.write_text(json.dumps(manifest, indent=1))
        print(cid, manifest[cid]["sec"], flush=True)


if __name__ == "__main__":
    main()
