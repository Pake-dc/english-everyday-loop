"""Kiểm tra toàn bộ dữ liệu JSON trong public/data/. Chạy: python3 tools/check_data.py"""
import json
import pathlib
import re
import sys

DATA = pathlib.Path(__file__).resolve().parent.parent / "public" / "data"
all_ids: list[str] = []


def load(name: str):
    p = DATA / name
    assert p.exists(), f"Thiếu file {p}"
    return json.loads(p.read_text(encoding="utf-8"))


GRAMMAR_BOOK_SOURCES = ("ngpgt", "egu", "destination_b2")


def check_meta(item: dict, ctx: str, extra_sources: tuple[str, ...] = ()):
    assert isinstance(item.get("id"), str) and item["id"], f"{ctx}: thiếu id"
    assert item.get("source") in ("own", "real", *extra_sources), f"{ctx}: source không hợp lệ"
    assert item.get("status") in ("ready", "provisional", "draft"), f"{ctx}: status không hợp lệ"
    all_ids.append(item["id"])


def check_grammar_theory(grammar: list[dict]):
    if not (DATA / "grammar_theory.json").is_file():
        return
    lessons = load("grammar_theory.json")
    assert isinstance(lessons, list), "grammar_theory: cần danh sách bài học"
    topics = {
        q["t"] for q in grammar if not q.get("duplicateOf") and
        (q["source"] not in GRAMMAR_BOOK_SOURCES or q["status"] != "draft")
    }

    def has_text(value):
        return isinstance(value, str) and bool(value.strip())

    for idx, lesson in enumerate(lessons):
        ctx = f"grammar_theory[{idx}]"
        assert isinstance(lesson, dict), f"{ctx}: bài học không hợp lệ"
        for field in ("id", "part", "title"):
            assert has_text(lesson.get(field)), f"{ctx}: thiếu {field}"
        all_ids.append(lesson["id"])
        assert lesson.get("relatedTopic") is None or (
            has_text(lesson["relatedTopic"]) and lesson["relatedTopic"] in topics
        ), f"{ctx}: chủ đề luyện tập không tồn tại"
        usages = lesson.get("usages")
        assert isinstance(usages, list) and usages, f"{ctx}: thiếu cách dùng"
        codes = set()
        for usage in usages:
            assert isinstance(usage, dict), f"{ctx}: cách dùng không hợp lệ"
            code = usage.get("code")
            assert has_text(code) and code not in codes, f"{ctx}: mã cách dùng thiếu hoặc trùng"
            codes.add(code)
            assert has_text(usage.get("title")), f"{ctx}/{code}: thiếu tiêu đề"
            example = usage.get("lead_example")
            if example is not None:
                assert isinstance(example, dict) and has_text(example.get("en")), f"{ctx}/{code}: ví dụ không hợp lệ"
                assert example.get("vi") is None or has_text(example["vi"]), f"{ctx}/{code}: bản dịch không hợp lệ"
            for table_key in ("rule_table", "pattern_table"):
                table = usage.get(table_key)
                if table is None:
                    continue
                assert isinstance(table, dict), f"{ctx}/{code}: bảng không hợp lệ"
                columns, rows = table.get("columns"), table.get("rows")
                assert isinstance(columns, list) and columns and all(map(has_text, columns)), f"{ctx}/{code}: cột không hợp lệ"
                assert isinstance(rows, list) and rows and all(
                    isinstance(row, list) and len(row) == len(columns) and all(isinstance(cell, str) for cell in row)
                    for row in rows
                ), f"{ctx}/{code}: số ô không khớp với cột hoặc ô không phải văn bản"
            assert usage.get("note") is None or isinstance(usage["note"], str), f"{ctx}/{code}: ghi chú không hợp lệ"
            summary = usage.get("summary", [])
            assert isinstance(summary, list) and all(map(has_text, summary)), f"{ctx}/{code}: tóm tắt không hợp lệ"
            group = usage.get("group")
            assert group is None or has_text(group), f"{ctx}/{code}: nhãn nhóm (group) không hợp lệ"


def main():
    g = load("grammar.json")
    grammar_by_id = {q["id"]: q for q in g}
    for idx, q in enumerate(g):
        check_meta(q, f"grammar[{idx}]", GRAMMAR_BOOK_SOURCES)
        assert q.get("t") and q.get("q"), f"{q['id']}: thiếu t hoặc q"
        assert isinstance(q.get("o"), list) and len(q["o"]) in (3, 4), f"{q['id']}: cần 3 hoặc 4 lựa chọn"
        assert all(isinstance(v, str) and v.strip() for v in q["o"]), f"{q['id']}: lựa chọn trống"
        assert len(set(v.strip().casefold() for v in q["o"])) == len(q["o"]), f"{q['id']}: lựa chọn trùng"
        assert type(q.get("a")) is int and 0 <= q["a"] < len(q["o"]), f"{q['id']}: đáp án a={q.get('a')} không hợp lệ"
        # Grammar options are shuffled at session start. Explanation text must
        # refer to the original option contents, independent of displayed letters.
        e = q.get("e", "")
        assert isinstance(e, str) and e.strip(), f"{q['id']}: thiếu giải thích"
        assert not re.search(r"Đáp án\s+[A-D]\b", e, re.I), f"{q['id']}: giải thích dùng chữ cái đáp án cố định"
        paragraphs = e.split("\n\n")
        assert len(paragraphs) == 3 and all(p.strip() for p in paragraphs), f"{q['id']}: cần đúng 3 đoạn giải thích"
        assert "\n" not in "".join(paragraphs) and "\r" not in e, f"{q['id']}: xuống hàng sai định dạng"
        answer, analysis, translation = paragraphs
        assert answer.startswith("Đáp án đúng:") and answer.partition("Giải thích:")[2].strip(), f"{q['id']}: thiếu giải thích đáp án đúng"
        assert analysis.startswith("Phân tích từng lựa chọn:") and analysis.partition(":")[2].strip(), f"{q['id']}: thiếu phân tích lựa chọn"
        assert translation.startswith("Dịch:") and translation.partition(":")[2].strip(), f"{q['id']}: thiếu bản dịch"
        assert q["o"][q["a"]] in answer, f"{q['id']}: giải thích thiếu nguyên văn đáp án đúng"
        assert all(option in analysis for option in q["o"]), f"{q['id']}: phân tích thiếu lựa chọn"
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", e) if len(s.strip()) > 15]
        assert len(sentences) == len(set(sentences)), f"{q['id']}: giải thích có câu lặp nguyên văn"
        if q.get("duplicateOf"):
            original = grammar_by_id.get(q["duplicateOf"])
            assert original and original is not q and not original.get("duplicateOf"), f"{q['id']}: duplicateOf không hợp lệ"
            normalize = lambda text: re.sub(r"[\W_]+", "", text.casefold())
            assert normalize(q["q"]) == normalize(original["q"]), f"{q['id']}: câu gốc khác nội dung"
            assert normalize(q["o"][q["a"]]) == normalize(original["o"][original["a"]]), f"{q['id']}: câu gốc khác đáp án"

    check_grammar_theory(g)

    r1 = load("reading_p1.json")
    for idx, item in enumerate(r1):
        check_meta(item, f"reading_p1[{idx}]")
        assert item.get("t") and isinstance(item.get("i"), list) and len(item["i"]) == 5, f"{item['id']}: cần 5 câu"
        for j, sub in enumerate(item["i"]):
            assert sub.get("q") and isinstance(sub.get("o"), list) and len(sub["o"]) == 3, f"{item['id']}[{j}]: cần 3 lựa chọn"
            assert sub.get("a") in (0, 1, 2), f"{item['id']}[{j}]: đáp án không hợp lệ"

    r2 = load("reading_p2.json")
    for idx, item in enumerate(r2):
        check_meta(item, f"reading_p2[{idx}]")
        assert item.get("t") and item.get("f"), f"{item['id']}: thiếu t hoặc f"
        assert isinstance(item.get("s"), list) and len(item["s"]) == 5, f"{item['id']}: cần 5 câu sắp xếp"

    r3 = load("reading_p3.json")
    for idx, item in enumerate(r3):
        check_meta(item, f"reading_p3[{idx}]")
        assert item.get("t") and isinstance(item.get("p"), list) and len(item["p"]) == 4, f"{item['id']}: cần 4 đoạn văn"
        if "p_vi" in item:
            assert len(item["p_vi"]) == len(item["p"]) and all(item["p_vi"]), f"{item['id']}: bản dịch phải khớp số đoạn"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 6, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("a") in (0, 1, 2, 3), f"{item['id']}[{j}]: đáp án không hợp lệ"
            assert (sub.get("e") or "").strip() not in ("", "—", "-"), f"{item['id']}[{j}]: thiếu giải thích"

    r4 = load("reading_p4.json")
    for idx, item in enumerate(r4):
        check_meta(item, f"reading_p4[{idx}]")
        assert item.get("title") and item.get("instr"), f"{item['id']}: thiếu title hoặc instr"
        headings = item.get("headings")
        p = item.get("p")
        a = item.get("a")
        assert isinstance(headings, list) and len(headings) >= 7, f"{item['id']}: cần >=7 heading"
        assert isinstance(p, list) and len(p) == 7, f"{item['id']}: cần 7 đoạn văn"
        if "p_vi" in item:
            assert len(item["p_vi"]) == len(p) and all(item["p_vi"]), f"{item['id']}: bản dịch phải khớp số đoạn"
        assert isinstance(a, list) and len(a) == 7, f"{item['id']}: cần 7 đáp án"
        for j, v in enumerate(a):
            assert isinstance(v, int) and 0 <= v < len(headings), f"{item['id']}[{j}]: đáp án không hợp lệ"
        e = item.get("e")
        if e is not None:
            assert isinstance(e, list) and len(e) == 7, f"{item['id']}: e phải có 7 mục nếu có"

    l1 = load("listening_p1.json")
    for idx, q in enumerate(l1):
        check_meta(q, f"listening_p1[{idx}]")
        assert q.get("q") and isinstance(q.get("o"), list) and len(q["o"]) == 3, f"{q['id']}: cần 3 lựa chọn"
        assert q.get("a") in (0, 1, 2), f"{q['id']}: đáp án không hợp lệ"

    l2 = load("listening_p2.json")
    for idx, item in enumerate(l2):
        check_meta(item, f"listening_p2[{idx}]")
        assert item.get("t") and isinstance(item.get("sp"), list) and len(item["sp"]) == 4, f"{item['id']}: cần 4 người nói"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 4, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("a") in (0, 1, 2, 3), f"{item['id']}[{j}]: đáp án không hợp lệ"
            assert (sub.get("e") or "").strip() not in ("", "—", "-"), f"{item['id']}[{j}]: thiếu giải thích"

    l3 = load("listening_p3.json")
    for idx, item in enumerate(l3):
        check_meta(item, f"listening_p3[{idx}]")
        assert item.get("t") and isinstance(item.get("d"), list) and len(item["d"]) > 0, f"{item['id']}: thiếu hội thoại"
        assert all(isinstance(turn, list) and len(turn) == 2 and turn[0] in ("M", "W")
                   and isinstance(turn[1], str) and turn[1].strip()
                   for turn in item["d"]), f"{item['id']}: lượt thoại M/W không hợp lệ"
        assert item.get("audioFlip") == f"audio/{item['id']}_flip.m4a", f"{item['id']}: thiếu hoặc sai đường dẫn audio đảo vai"
        for suffix in ("", "_slow"):
            stem = f"{item['id']}_flip{suffix}"
            audio = DATA / "audio" / f"{stem}.m4a"
            marks = DATA / "audio_words" / f"{stem}.json"
            assert audio.is_file() and audio.stat().st_size > 0, f"{item['id']}: thiếu {audio.name}"
            assert marks.is_file() and marks.stat().st_size > 0, f"{item['id']}: thiếu {marks.name}"
            assert json.loads(marks.read_text(encoding="utf-8")), f"{item['id']}: mốc từ rỗng {marks.name}"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 3, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("a") in (0, 1, 2), f"{item['id']}[{j}]: đáp án không hợp lệ"
            assert (sub.get("e") or "").strip() not in ("", "—", "-"), f"{item['id']}[{j}]: thiếu giải thích"

    l4 = load("listening_p4.json")
    for idx, item in enumerate(l4):
        check_meta(item, f"listening_p4[{idx}]")
        assert item.get("t") and item.get("script"), f"{item['id']}: thiếu t hoặc script"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 1, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and isinstance(sub.get("o"), list) and len(sub["o"]) == 3, f"{item['id']}[{j}]: cần 3 lựa chọn"
            assert sub.get("a") in (0, 1, 2), f"{item['id']}[{j}]: đáp án không hợp lệ"

    l5 = load("listening_p5.json")
    for idx, item in enumerate(l5):
        check_meta(item, f"listening_p5[{idx}]")
        assert item.get("t") and item.get("script"), f"{item['id']}: thiếu t hoặc script"
        audio = DATA / "audio" / f"{item['id']}.m4a"
        assert audio.is_file() and audio.stat().st_size > 0, f"{item['id']}: thiếu {audio.name}"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 1, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and isinstance(sub.get("o"), list) and 2 <= len(sub["o"]) <= 4, f"{item['id']}[{j}]: cần 2-4 lựa chọn"
            assert isinstance(sub.get("a"), int) and 0 <= sub["a"] < len(sub["o"]), f"{item['id']}[{j}]: đáp án không hợp lệ"

    vocab = {}
    for vk in ("v1", "v2", "v3", "v4"):
        vd = load(f"vocab_{vk}.json")
        vocab[vk] = vd
        for idx, item in enumerate(vd):
            check_meta(item, f"vocab_{vk}[{idx}]")
            assert item.get("t") == vk and item.get("instr"), f"{item['id']}: thiếu t hoặc instr"
            assert isinstance(item.get("o"), list) and len(item["o"]) == 10, f"{item['id']}: cần 10 lựa chọn"
            assert isinstance(item.get("q"), list) and len(item["q"]) == 5, f"{item['id']}: cần 5 câu"
            for j, sub in enumerate(item["q"]):
                assert sub.get("q") and isinstance(sub.get("a"), int) and 0 <= sub["a"] < 10, f"{item['id']}[{j}]: đáp án không hợp lệ"

    s5 = load("speaking_p2_topics.json")
    for idx, item in enumerate(s5):
        check_meta(item, f"s5[{idx}]")
        assert item.get("t") == "s5" and item.get("topic"), f"{item['id']}: thiếu t hoặc topic"
        assert isinstance(item.get("img"), list), f"{item['id']}: thiếu img"
        for img in item.get("img", []):
            assert (DATA / img).exists(), f"{item['id']}: thiếu ảnh {img}"
        assert isinstance(item.get("q"), list) and len(item["q"]) == 3, f"{item['id']}: cần 3 câu"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("starter") and sub.get("sample"), f"{item['id']}[{j}]: thiếu nội dung"
            if sub.get("audio"):
                assert (DATA / sub["audio"]).exists(), f"{item['id']}[{j}]: thiếu audio {sub['audio']}"

    wc1 = load("writing_club_p1.json")
    for idx, item in enumerate(wc1):
        check_meta(item, f"wc1[{idx}]")
        assert item.get("club") and item.get("context"), f"{item['id']}: thiếu club/context"
        assert isinstance(item.get("tasks"), list) and item["tasks"], f"{item['id']}: thiếu tasks"
        for j, sub in enumerate(item["tasks"]):
            assert sub.get("q") and sub.get("hint"), f"{item['id']}[{j}]: thiếu q/hint"

    wc2 = load("writing_club_p2.json")
    for idx, item in enumerate(wc2):
        check_meta(item, f"wc2[{idx}]")
        assert item.get("club") and item.get("question"), f"{item['id']}: thiếu club/question"

    wc3 = load("writing_club_p3.json")
    for idx, item in enumerate(wc3):
        check_meta(item, f"wc3[{idx}]")
        assert item.get("club") and item.get("instruction"), f"{item['id']}: thiếu club/instruction"
        assert isinstance(item.get("tasks"), list) and item["tasks"], f"{item['id']}: thiếu tasks"
        for j, sub in enumerate(item["tasks"]):
            assert sub.get("raw_q"), f"{item['id']}[{j}]: thiếu raw_q"

    wc4 = load("writing_club_p4.json")
    for idx, item in enumerate(wc4):
        check_meta(item, f"wc4[{idx}]")
        assert item.get("club") and item.get("context"), f"{item['id']}: thiếu club/context"
        assert isinstance(item.get("tasks"), list) and len(item["tasks"]) == 2, f"{item['id']}: cần 2 task email"
        for j, sub in enumerate(item["tasks"]):
            assert sub.get("instr") and sub.get("model_answer"), f"{item['id']}[{j}]: thiếu instr/model_answer"

    ex = load("exams_writing_speaking.json")
    for idx, e in enumerate(ex):
        check_meta(e, f"exams[{idx}]")
        for sk in ("w", "s"):
            for part, obj in e.get(sk, {}).items():
                check_meta(obj, f"exams[{idx}].{sk}.{part}")
                assert isinstance(obj.get("x"), list), f"{obj['id']}: thiếu x"
                for img in obj.get("img", []):
                    assert (DATA / img).exists(), f"{obj['id']}: thiếu ảnh {img}"

    vl = load("vocab_learn.json")
    vl_total = 0
    for grp in ("words", "phrases"):
        items = vl.get(grp, [])
        assert isinstance(items, list) and items, f"vocab_learn.{grp}: thiếu dữ liệu"
        seen_keys = set()
        for idx, it in enumerate(items):
            ctx = f"vocab_learn.{grp}[{idx}]"
            assert isinstance(it.get("id"), str) and it["id"], f"{ctx}: thiếu id"
            assert it.get("w") and it.get("pos") and it.get("vi"), f"{ctx}: thiếu w/pos/vi"
            assert it["pos"] in ("n", "v", "adj", "adv", "conj", "prep", "pron", "phr.v", "expr", "idiom"), f"{ctx}: từ loại không hợp lệ"
            key = (it["w"].strip().lower(), it["pos"])
            assert key not in seen_keys, f"{ctx}: trùng (w, pos) = {key}"
            seen_keys.add(key)
            all_ids.append(it["id"])
        vl_total += len(items)

    assert len(all_ids) == len(set(all_ids)), "Phát hiện trùng id!"
    print(
        f"OK: {len(all_ids)} id duy nhất | "
        f"g={len(g)}, r1={len(r1)}, r2={len(r2)}, r3={len(r3)}, r4={len(r4)}, "
        f"l1={len(l1)}, l2={len(l2)}, l3={len(l3)}, l4={len(l4)}, l5={len(l5)}, "
        f"v1={len(vocab['v1'])}, v2={len(vocab['v2'])}, v3={len(vocab['v3'])}, v4={len(vocab['v4'])}, "
        f"s5={len(s5)}, ex={len(ex)}, "
        f"wc1={len(wc1)}, wc2={len(wc2)}, wc3={len(wc3)}, wc4={len(wc4)}, "
        f"vocab_learn.words={len(vl.get('words', []))}, vocab_learn.phrases={len(vl.get('phrases', []))}"
    )


if __name__ == "__main__":
    try:
        main()
    except AssertionError as err:
        print("LỖI DỮ LIỆU:", err, file=sys.stderr)
        sys.exit(1)
