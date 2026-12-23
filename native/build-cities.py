"""Builds ../cities.txt from GeoNames data (CC BY 4.0), as packed by the geonamescache package on PyPI.

Usage: python3 build-cities.py path/to/geonamescache/data
Line 1 is the time zone list. Then one city per line, largest first, tab-separated:
name, Arabic names split by "|" (first one is shown), country, latitude, longitude, time zone index.
"""
import json,re,sys,unicodedata
ARAB=set('IQ SA KW AE QA BH OM YE JO SY LB PS EG SD LY TN DZ MA MR SO DJ KM EH'.split())
src=sys.argv[1];rows={}
for f,keep in(('cities5000.json',lambda c:True),('cities500.json',lambda c:c['countrycode'] in ARAB)):
    for c in json.load(open(f'{src}/{f}',encoding='utf8')).values():
        if keep(c):rows[c['geonameid']]=c
def arabic(c):
    out=[]
    for n in c['alternatenames']:
        n=''.join(x for x in unicodedata.normalize('NFC',n) if not'\u064b'<=x<='\u065f' and x!='\u0640').strip()
        if re.fullmatch('[\u0621-\u063a\u0641-\u064a -]+',n) and len(n)>1 and not re.search('[ةى][^ ]',n) and n not in out:out.append(n)
    home=c['countrycode'] in ARAB
    # The list also holds Persian and Urdu spellings: prefer letters only Arabic uses, then short names.
    def score(n):return(('ة' in n)+('ي' in n)+('ك' in n)+(home and n.startswith('ال'))-(1 if re.search('.[أإ]',n) else 0)-(1 if n.endswith('ه') else 0)-len(n)*.12)
    return sorted(out,key=lambda n:-score(n))[:3]
cs=sorted(rows.values(),key=lambda c:-c['population'])
tz=sorted({c['timezone'] for c in cs});ix={t:i for i,t in enumerate(tz)}
lines=['\t'.join(tz)]
for c in cs:
    name=c['name']+(', '+c['admin1code'] if c['countrycode']=='US' else '')
    lines.append('\t'.join([name,'|'.join(arabic(c)),c['countrycode'],f"{c['latitude']:.3f}",f"{c['longitude']:.3f}",str(ix[c['timezone']])]))
open('../cities.txt','w',encoding='utf8').write('\n'.join(lines))
print(len(cs),'cities',sum(1 for l in lines[1:] if l.split('\t')[1]),'with Arabic names')
