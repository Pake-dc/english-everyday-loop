"""Generate SV reading practice audio with the project's Edge TTS audio pipeline.
Run with .venv/bin/python tools/gen_reading_audio.py. Existing files are reused.
"""
import asyncio
import json
import subprocess
from gen_audio import DATA, AUDIO_DIR, WORDS_DIR, VOICE_WOMAN, VOICE_MAN, build_and_log

async def main():
    for part in range(1, 5):
        path = DATA / f'reading_p{part}.json'
        items = json.loads(path.read_text())
        for index, item in enumerate(items):
            ident = item['id']
            selected = ident in {'r3_0011', 'r3_0025', 'r2_0021'} or 'sv2026' in ident or (part == 3 and int(ident.split('_')[1]) >= 53) or (part == 4 and int(ident.split('_')[1]) >= 50)
            if not selected:
                continue
            if part == 1:
                text = ' '.join(q['q'].replace('[ ... ]', q['o'][q['a']]) for q in item['i'])
            elif part == 2:
                text = ' '.join([item['f'], *item['s']])
            else:
                text = ' '.join(f"{'Person' if part == 3 else 'Paragraph'} {'ABCDEFG'[i]}. {p}" for i, p in enumerate(item['p']))
            out = AUDIO_DIR / f'{ident}.m4a'
            valid = out.exists() and subprocess.run(['ffprobe', '-v', 'error', str(out)], capture_output=True).returncode == 0
            if not valid:
                await build_and_log(ident, [(VOICE_WOMAN if index % 2 == 0 else VOICE_MAN, text)], out, WORDS_DIR / f'{ident}.json')
            item['audio'] = f'audio/{ident}.m4a'
        latest = json.loads(path.read_text())
        generated = {item['id']: item['audio'] for item in items if item.get('audio')}
        for item in latest:
            if item['id'] in generated:
                item['audio'] = generated[item['id']]
        path.write_text(json.dumps(latest, ensure_ascii=False, indent=2) + '\n')

if __name__ == '__main__':
    asyncio.run(main())
