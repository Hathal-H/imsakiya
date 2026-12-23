"""Builds ../quran/meta.json (surahs, pages, juz, reciters).

Usage: python3 build-quran.py quran-data.xml editions.json by-surah.json
Sources: tanzil.net/res/text/metadata/quran-data.xml, api.alquran.cloud/v1/edition/format/audio,
cdn.islamic.network/quran/info/by-surah/info.json
"""
import json,sys,xml.etree.ElementTree as E
x=E.parse(sys.argv[1]).getroot();ed={e['identifier']:e for e in json.load(open(sys.argv[2]))['data']}
g=lambda t:[[int(p.get('sura')),int(p.get('aya'))] for p in x.iter(t)]
full=set()
def walk(n):
    if n.get('type')!='directory':return
    if sum(c['type']=='file' for c in n['contents'])==114:full.add(n['name'])
    for c in n['contents']:walk(c)
for n in json.load(open(sys.argv[3])):walk(n)
# Not plain recitations, unnamed, or the same reciter twice.
skip={'ar.lesaintcorantraduitenfrancais','ar.sudaisshuraymnaeemsultan','ar.oimaoqataris','ar.alhusaynialazazichildren','ar.alafasy','ar.muhammadalmehysni','ar.aymanswed'}
names={i.removesuffix('-surah'):e['name'].strip() for i,e in ed.items() if e['type']=='surahbysurah'}
names.update({'ar.abdurrazaqbinabtanaldulaimi':'عبد الرزاق بن عبطان الدليمي'})
first=['ar.misharyrashidalafasy','ar.abdulbasitmurattal','ar.abdulbasitmujawwad','ar.muhammadsiddiqalminshawimujawwad','ar.mustafaismail','ar.mahmoudalialbanna','ar.saudalshuraim','ar.yasseraldossari','ar.nasseralqatami','ar.abdurrazaqbinabtanaldulaimi','ar.mustafaraadalazzawi']
sur=[i for i in full if i.startswith('ar.') and i in names and i not in skip]
sur.sort(key=lambda i:(first.index(i) if i in first else 99,names[i]))
# From mp3quran.net, which lets developers use its links (mp3quran.net/eng/privacy). Files are 001.mp3 to 114.mp3.
# Each: id, name, folder, surahs the site does not have.
extra=[['hichamlharraz','هشام الهراز (ورش عن نافع)','https://cdn.mp3quran.net/audio/hicham-lharraz/r1/',[33]]]
aya=[('ar.alafasy',128),('ar.husary',128),('ar.husarymujawwad',128),('ar.minshawi',128),('ar.abdulbasitmurattal',192),('ar.abdurrahmaansudais',192),('ar.mahermuaiqly',128),('ar.ahmedajamy',128),('ar.hudhaify',128),('ar.muhammadayyoub',128),('ar.muhammadjibreel',128),('ar.shaatree',128),('ar.abdullahbasfar',192),('ar.hanirifai',192)]
# Surah files with verse timings (build-timings.mjs): id, name, 0, folder, timings file, missing surahs.
timed=[['hichamlharraz','هشام الهراز (ورش)',0,extra[0][2],'quran/harraz.json',extra[0][3]]]
m={'suras':[[s.get('name'),int(s.get('ayas')),1 if s.get('type')=='Meccan' else 0] for s in x.iter('sura')],'pages':g('page'),'juz':g('juz'),
'surah':(lambda l:l[:1]+extra+l[1:])([[i[3:],names[i]] for i in sur]),'ayah':(lambda l:l[:1]+timed+l[1:])([[i[3:],ed[i]['name'].strip(),b] for i,b in aya])}
json.dump(m,open('../quran/meta.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(m['suras']),len(m['pages']),len(m['juz']),len(m['surah']),'surah reciters',len(m['ayah']),'ayah reciters')
