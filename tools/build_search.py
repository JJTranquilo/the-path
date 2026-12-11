# Builds library/fulltext.json: the English of every Library text, one short line per segment, for in-app search.
import json, glob, os, re, sys
root = sys.argv[1]; out = {}
for p in sorted(glob.glob(os.path.join(root, 'library/t/*.json'))):
    d = json.load(open(p)); tid = os.path.basename(p)[:-5]; rows = []
    for seg, v in d.get('segs', {}).items():
        en = (v[1] if len(v) > 1 else '') or ''
        en = re.sub(r'\s+', ' ', en).strip()
        if len(en) > 2: rows.append([seg, en])
    if rows: out[tid] = rows
json.dump(out, open(os.path.join(root, 'library/fulltext.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'texts', os.path.getsize(os.path.join(root, 'library/fulltext.json')) // 1024, 'KB')
