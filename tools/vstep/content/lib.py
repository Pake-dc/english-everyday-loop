"""Kiểu dữ liệu gọn để soạn đề. Đáp án ĐÚNG luôn viết đầu tiên; build_data.py sẽ
xáo vị trí A/B/C/D nên lời giải không được nhắc tới chữ cái."""


def q(question, correct, w1, w2, w3, explain):
    return {"q": question, "o": [correct, w1, w2, w3], "e": explain}


def clip(title, lines, questions):
    """lines: chuỗi nhiều dòng, mỗi dòng 'W: ...' hoặc 'M: ...'."""
    script = []
    for line in lines.strip().splitlines():
        who, text = line.split(":", 1)
        script.append([who.strip(), text.strip()])
    return {"title": title, "script": script, "q": questions}


def passage(title, level, text, questions):
    return {"title": title, "level": level,
            "p": [" ".join(x.split()) for x in text.strip().split("\n\n")], "q": questions}
