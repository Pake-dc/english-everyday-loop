#!/usr/bin/env python3
"""content/*.py -> public/data/vstep/*.json, kèm kiểm tra đúng cấu trúc VSTEP bậc 3–5.

  python3 tools/vstep/build_data.py
Vị trí đáp án được xáo cố định theo id (chạy lại ra kết quả y hệt)."""
import collections, hashlib, importlib, json, pathlib, random, sys

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parents[1] / "public" / "data" / "vstep"
sys.path.insert(0, str(HERE / "content"))


def questions(prefix, items, positions):
    out = []
    for i, x in enumerate(items, 1):
        assert len(set(x["o"])) == 4, (prefix, x["q"], "lựa chọn trùng")
        assert x["e"].strip(), (prefix, "thiếu giải thích")
        a = positions.pop()
        opts = x["o"][1:]
        random.Random(f"{prefix}_{i}").shuffle(opts)
        opts.insert(a, x["o"][0])
        out.append({"id": f"{prefix}_{i}", "q": x["q"], "o": opts, "a": a, "e": x["e"]})
    return out


def balanced(seed, n):
    pos = [i % 4 for i in range(n)]
    random.Random(seed).shuffle(pos)
    return pos


def build_test(n):
    m = importlib.import_module(f"test{n}")
    parts = (m.PART1, m.PART2, m.PART3)
    assert [len(p) for p in parts] == [8, 3, 3], f"đề {n}: số bài nghe sai"
    assert [sum(len(c["q"]) for c in p) for p in parts] == [8, 12, 15], f"đề {n}: số câu nghe sai"
    lpos = balanced(f"L{n}", 35)
    listening = []
    for part, items in enumerate(parts, 1):
        for i, c in enumerate(items, 1):
            cid = f"t{n}_l{part}_{i}"
            listening.append({"id": cid, "part": part, "title": c["title"], "script": c["script"],
                              "audio": f"{cid}.m4a", "q": questions(cid, c["q"], lpos)})
    assert len(m.READING) == 4 and all(len(p["q"]) == 10 for p in m.READING), f"đề {n}: đọc phải 4×10 câu"
    words = sum(len(x.split()) for p in m.READING for x in p["p"])
    assert 1900 <= words <= 2050, f"đề {n}: tổng {words} từ, ngoài khoảng 1900–2050"
    rpos = balanced(f"R{n}", 40)
    reading = [{"id": f"t{n}_r{i}", "title": p["title"], "level": p["level"], "p": p["p"],
                "q": questions(f"t{n}_r{i}", p["q"], rpos)} for i, p in enumerate(m.READING, 1)]
    w, s = m.WRITING, m.SPEAKING
    assert len(w["task1"]["sample"].split()) >= 120, f"đề {n}: bài mẫu Task 1 ngắn"
    assert len(w["task2"]["sample"].split()) >= 250, f"đề {n}: bài mẫu Task 2 ngắn"
    assert len(s["part1"]) == 2 and 3 <= sum(len(t["qs"]) for t in s["part1"]) <= 6
    assert len(s["part2"]["options"]) == 3 and len(s["part3"]["ideas"]) == 3 and s["part3"]["follow"]
    return {"id": f"t{n}", "title": m.TITLE, "listening": listening, "reading": reading,
            "writing": w, "speaking": s}


def main():
    import banks
    OUT.mkdir(parents=True, exist_ok=True)
    index = []
    for n in (1, 2, 3):
        t = build_test(n)
        (OUT / f"{t['id']}.json").write_text(json.dumps(t, ensure_ascii=False, separators=(",", ":")), "utf-8")
        keys = [q["a"] for s in t["listening"] + t["reading"] for q in s["q"]]
        print(t["id"], "OK", len(keys), "câu, phân bố đáp án", sorted(collections.Counter(keys).items()))
        index.append({"id": t["id"], "title": t["title"]})
    bank = {
        "task1": [{"id": f"w1_{i:02}", "title": b["who"], "prompt": b["prompt"]} for i, b in enumerate(banks.TASK1, 1)],
        "task2": [{"id": f"w2_{i:02}", "title": a, "prompt": b + "\n\nUse specific reasons and examples."} for i, (a, b) in enumerate(banks.TASK2, 1)],
        "part1": [{"id": f"s1_{i:02}", "topic": a, "qs": b} for i, (a, b) in enumerate(banks.PART1, 1)],
        "part2": [{"id": f"s2_{i:02}", **b} for i, b in enumerate(banks.PART2, 1)],
        "part3": [{"id": f"s3_{i:02}", **b} for i, b in enumerate(banks.PART3, 1)],
    }
    (OUT / "banks.json").write_text(json.dumps(bank, ensure_ascii=False, separators=(",", ":")), "utf-8")
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False), "utf-8")
    print({k: len(v) for k, v in bank.items()})


if __name__ == "__main__":
    main()
