import gzip, sys, json, re
import xml.etree.ElementTree as ET
src, out = sys.argv[1], sys.argv[2]
tree = ET.parse(gzip.open(src))
root = tree.getroot()
hdr = root.find('header')
ver = hdr.findtext('file_version'); db = hdr.findtext('date_of_creation')
by = {}
n=0
for ch in root.iter('character'):
    lit = ch.findtext('literal')
    sc = ch.find('misc/stroke_count')
    if sc is None: continue
    s = int(sc.text); by.setdefault(s, []).append(lit); n+=1
data = {"source":"KANJIDIC2 (EDRDG)","version":ver,"created":db,"license":"CC BY-SA 4.0","count":n,
        "byStrokes":{str(k):''.join(v) for k,v in sorted(by.items())}}
json.dump(data, open(out,'w',encoding='utf-8'), ensure_ascii=False, separators=(',',':'))
print(ver, db, n, max(by))
