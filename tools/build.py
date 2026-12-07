#!/usr/bin/env python3
"""content/ 의 원고를 public/data.js 로 묶는다. 고친 뒤:  python3 tools/build.py"""
import json, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = ['hassabis', 'choi', 'chung', 'slat', 'leebc', 'ando']  # 책에 실린 차례
rooms = {i: json.load(open(os.path.join(root, 'content', 'rooms', i + '.json'), encoding='utf-8')) for i in ORDER}
for i, r in rooms.items():
    assert len(r['blocks']) == 4 and len(r['cells']) == 4 and r['page'], i
practice = json.load(open(os.path.join(root, 'content', 'practice.json'), encoding='utf-8'))
data = {'order': ORDER, 'rooms': rooms, 'practice': practice}
with open(os.path.join(root, 'public', 'data.js'), 'w', encoding='utf-8') as f:
    f.write('window.J1DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n')
print('public/data.js', len(ORDER), '방,', sum(len(v) for v in practice.values()), '블록 문제')
