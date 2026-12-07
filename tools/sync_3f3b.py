#!/usr/bin/env python3
"""3f3b(BALANCE 3 사이트)의 초급 방 원고를 가져온다.

    python3 tools/sync_3f3b.py <3f3b 저장소 폴더>
    python3 tools/build.py

3f3b의 public/data.js에서 level이 'elem'인 방을 모두 content/rooms/에 쓰고,
책 밖의 방 차례를 content/library.json에, 초급 책 서문을 content/reading.json에 적는다. 책의 여섯 방(BOOK)도 덮어쓴다.
"""
import json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOOK = ['hassabis', 'choi', 'chung', 'slat', 'leebc', 'ando']
src = os.path.join(sys.argv[1], 'public', 'data.js')
s = open(src, encoding='utf-8').read()
d = json.loads(s[s.index('{'):s.rindex('}') + 1])
lib, changed = [], []
for i in d['order']:
    r = d['rooms'][i]
    if r['level'] != 'elem':
        continue
    assert r.get('src') and len(r.get('blocks') or []) == 4 and len(r['cells']) == 4, i
    path = os.path.join(root, 'content', 'rooms', i + '.json')
    old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else None
    if old != r:
        changed.append(i)
        json.dump(r, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    if i not in BOOK:
        lib.append(i)
json.dump(lib, open(os.path.join(root, 'content', 'library.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# 초급 책 서문(길잡이의 ‘책을 펴기 전에’)
json.dump(d['reading'], open(os.path.join(root, 'content', 'reading.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('책 밖의 방', len(lib), '개 · 새로 쓰거나 바뀐 방:', ', '.join(changed) or '없음')
