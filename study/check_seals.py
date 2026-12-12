import hashlib,json
from pathlib import Path
p=Path(__file__).resolve().parents[1]
for seal in ['FREEZE.json','FIRST_RESULTS.json','WEBSITE_RELEASE.json']:
    root=p/'website' if seal=='WEBSITE_RELEASE.json' else p
    for name,digest in json.loads((p/seal).read_text()).items():
        assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest,(seal,name)
print('Protocol, first results and website seals match.')
