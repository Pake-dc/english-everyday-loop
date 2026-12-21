"""Check the applied grammar explanations against the saved task baseline."""
import hashlib
import json
import re
import statistics
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP = HERE.parent.parent


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def without_explanation(q):
    return {key: value for key, value in q.items() if key != 'e'}


def main():
    baseline = read(HERE / 'baseline.json')
    data_path = APP / 'public/data/grammar.json'
    data = read(data_path)
    progress = read(HERE / 'progress.json')
    report = read(HERE / 'qc.json')
    assert len(data) == len(baseline) == 3822
    assert list(map(without_explanation, data)) == list(map(without_explanation, baseline))
    assert read(APP / 'dist/data/grammar.json') == data

    checks = dict(fixed_answer_letter=[], missing_exact_correct_answer=[],
                  missing_option_analysis=[], missing_translation=[],
                  multiline=[], unchanged_explanation=[])
    for q, old in zip(data, baseline):
        explanation = q['e']
        if re.search(r'Đáp án\s+[A-D]\b', explanation, re.I):
            checks['fixed_answer_letter'].append(q['id'])
        if not explanation.startswith('Đáp án đúng: “' + q['o'][q['a']] + '”.'):
            checks['missing_exact_correct_answer'].append(q['id'])
        analysis = explanation.partition('Phân tích từng lựa chọn: ')[2]
        analysis = analysis.rpartition(' Dịch: ')[0]
        if not all('“' + option + '”: ' in analysis for option in q['o']):
            checks['missing_option_analysis'].append(q['id'])
        if not explanation.rpartition(' Dịch: ')[2].strip() or ' Dịch: ' not in explanation:
            checks['missing_translation'].append(q['id'])
        if '\n' in explanation or '\r' in explanation:
            checks['multiline'].append(q['id'])
        if explanation == old['e']:
            checks['unchanged_explanation'].append(q['id'])

    assert not any(checks.values()), checks
    indexed = {q['id']: q for q in data}
    flagged = []
    for item in progress['items']:
        if item['source_review']:
            q = indexed[item['id']]
            flagged.append(dict(id=q['id'], question=q['q'], options=q['o'],
                                answer=q['o'][q['a']], explanation=q['e']))
    report.update(grammar_count=len(data), updated_count=len(data), remaining_count=0,
                  checks={key: len(value) for key, value in checks.items()},
                  source_review_count=len(flagged), source_items_to_review=flagged,
                  source_matched=progress['source_matched'],
                  source_option_detail_reused=progress['source_option_detail_reused'],
                  expanded_without_direct_source_option_detail=len(data)-progress['source_option_detail_reused'],
                  manual_overrides_count=len(read(HERE / 'overrides.json')),
                  new_median_chars=statistics.median(len(q['e']) for q in data),
                  grammar_sha256=hashlib.sha256(data_path.read_bytes()).hexdigest(),
                  browser=read(HERE / 'browser-verification.json'))
    (HERE / 'qc.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({key: report[key] for key in ('grammar_count', 'updated_count',
          'remaining_count', 'source_option_detail_reused', 'expanded_without_direct_source_option_detail',
          'source_review_count', 'new_median_chars', 'checks')}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
