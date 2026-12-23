"""Builds ../dhikr.json: Hisn al-Muslim by chapter, then supplications from the Quran and Sunnah.

Usage: python3 build-dhikr.py hisn.json duaa-of-magmu-azkar-book.json
Sources (both MIT): github.com/asellam/HisnElMuslim, github.com/AhmedElTabarani/duaa-of-magmu-azkar-book
Texts are copied as they are; only surrounding spaces are trimmed. Three references in the second file are corrected below:
two texts adapt the verse rather than quote it, and one has a wrong verse number.
"""
import json,sys
h,m=(json.load(open(f,encoding='utf-8-sig')) for f in sys.argv[1:3])
hisn=[[k.strip(),[[d['Text'].strip(),int(d['Count']),d['Reference'].strip()] for d in v['Adhkar']]] for k,v in h.items()]
pick=lambda q:[[d['text'].strip(),1,d['footnote'].strip()] for d in m if (d['type']=='hadith')!=q]
fix={16:('سورة','مقتبس من سورة'),20:('سورة','مقتبس من سورة'),33:('84','74')}
for d in m:
    if d['id'] in fix:
        a,b=fix[d['id']];assert a in d['footnote'];d['footnote']=d['footnote'].replace(a,b,1)
json.dump({'hisn':hisn,'quran':pick(True),'sunnah':pick(False)},open('../dhikr.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print(len(hisn),sum(len(c[1]) for c in hisn),len(pick(True)),len(pick(False)))
