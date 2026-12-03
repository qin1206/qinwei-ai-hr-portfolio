"""Run the same 37 questions against an explicitly configured local live service."""
from pathlib import Path
from datetime import datetime
import json, httpx
root = Path(__file__).resolve().parent
base = 'http://127.0.0.1:8001'
if not httpx.get(base+'/api/mode').json()['live']:
    raise SystemExit('请先启用本地模型模式。')
results = []
for item in json.loads((root/'questions.json').read_text(encoding='utf-8')):
    parts = []
    finished = False
    with httpx.stream('POST', base+'/api/chat', json={'message':item['question']}, timeout=150) as response:
        response.raise_for_status()
        for line in response.iter_lines():
            if line.startswith('event: done'):
                finished = True
            if line.startswith('data: '):
                parts.append(json.loads(line[6:]).get('token',''))
    answer = ''.join(parts)
    results.append({**item,'answer':answer,'complete':finished,'keyword_hit':item['expected'] in answer})
    output = root/'model-results.json'
    output.write_text(json.dumps(results,ensure_ascii=False,indent=2), encoding='utf-8')
print('已保存实际回复；请逐条审阅事实、边界和语气。',output)
