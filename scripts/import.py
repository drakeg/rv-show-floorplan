import csv,json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def validate(root=ROOT):
    data=root/'data'
    event=json.loads((data/'event.json').read_text())
    halls=json.loads((data/'halls.json').read_text())
    hallmap={h['id']:h for h in halls}
    if len(hallmap)!=len(halls): raise ValueError('Duplicate hall ID')
    for h in halls:
        if h.get('parent') and h['parent'] not in hallmap: raise ValueError('Unknown parent area')
        for key in ('boundary','footprint'):
            if key not in h: continue
            frame=hallmap[h['parent']] if key=='footprint' and h.get('parent') else h
            points=h[key]
            if len(points)<3 or any(len(pt)!=2 or not all(isinstance(v,(int,float)) and math.isfinite(v) for v in pt) or not (0<=pt[0]<=frame['width'] and 0<=pt[1]<=frame['height']) for pt in points): raise ValueError('Invalid area polygon')
    def read(name):
        with (data/name).open(newline='',encoding='utf-8-sig') as f: return list(csv.DictReader(f))
    booths=read('booths.csv'); seen=set()
    for b in booths:
        b['id']=b['id'].strip().upper()
        if not b['id'] or b['id'] in seen: raise ValueError('Duplicate or empty booth ID: '+b['id'])
        seen.add(b['id'])
        if b['hall'] not in hallmap: raise ValueError('Unknown hall: '+b['hall'])
        h=hallmap[b['hall']]
        for k,limit in [('x',h['width']),('y',h['height'])]:
            try: b[k]=float(b[k])
            except (ValueError,TypeError): raise ValueError('Missing or invalid coordinates: '+b['id'])
            if not math.isfinite(b[k]) or not 0<=b[k]<=limit: raise ValueError('Coordinates out of bounds: '+b['id'])
    exhibitors=read('exhibitors.csv')
    for e in exhibitors:
        e['booth_id']=e['booth_id'].strip().upper()
        if not e['name'].strip(): raise ValueError('Missing exhibitor name')
        if e['booth_id'] and e['booth_id'] not in seen: raise ValueError('Unknown booth: '+e['booth_id'])
    return dict(event=event,halls=halls,booths=booths,exhibitors=exhibitors)
if __name__=='__main__':
    result=validate()
    out=ROOT/'public/data/show.json'
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(result,indent=2)+'\n')
    print(f"Validated {len(result['booths'])} booths and {len(result['exhibitors'])} exhibitors")

