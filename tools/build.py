#!/usr/bin/env python3
"""content/ 의 원고를 public/data.js 로 묶는다. 고친 뒤:  python3 tools/build.py"""
import json, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOK = ['hassabis', 'choi', 'chung', 'slat', 'leebc', 'ando']  # 책에 실린 차례
LIB = json.load(open(os.path.join(root, 'content', 'library.json'), encoding='utf-8'))  # 책 밖의 방
load = lambda i: json.load(open(os.path.join(root, 'content', 'rooms', i + '.json'), encoding='utf-8'))
rooms = {i: load(i) for i in BOOK + LIB}
for i, r in rooms.items():
    assert len(r['blocks']) == 4 and len(r['cells']) == 4 and r['src'], i
    assert (i in BOOK) == bool(r.get('page')), i + ': 책의 방만 쪽 번호가 있어야 합니다'
practice = json.load(open(os.path.join(root, 'content', 'practice.json'), encoding='utf-8'))
reading = json.load(open(os.path.join(root, 'content', 'reading.json'), encoding='utf-8'))  # 초급 책 서문
data = {'order': BOOK, 'library': LIB, 'rooms': rooms, 'practice': practice, 'reading': reading}
with open(os.path.join(root, 'public', 'data.js'), 'w', encoding='utf-8') as f:
    f.write('window.J1DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n')
print('public/data.js · 책의 방', len(BOOK), '· 책 밖의 방', len(LIB), '·', sum(len(v) for v in practice.values()), '블록 문제')
