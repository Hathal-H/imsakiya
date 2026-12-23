// Builds ../quran/harraz.json: when each verse starts in Hisham Al-Harraz's surah recordings.
// Usage: node build-timings.mjs <folder with 1.json to 114.json> <quran-meta module path>
// Timings: https://www.mp3quran.net/api/v3/ayat_timing?surah=N&read=317 . They use Warsh verse numbers, and the
// app's mushaf uses Hafs numbers, so quran-meta (MIT) maps one to the other. Verses that share a Warsh verse become one entry.
// Output: per surah [first Hafs verse, start in ms, ...], or null for a surah the site does not have.
import fs from 'fs';
const [dir,mod]=process.argv.slice(2),{convertAyahSpan}=await import(mod),MISSING=[33];
const {suras}=JSON.parse(fs.readFileSync(new URL('../quran/meta.json',import.meta.url)));
const out=suras.map(([,n],i)=>{const s=i+1;if(MISSING.includes(s))return null;
const t=JSON.parse(fs.readFileSync(`${dir}/${s}.json`)),at=Object.fromEntries(t.map(x=>[x.ayah,x.start_time])),r=[];let last=0;
for(let a=1;a<=n;a++){if(s===1&&a===1){r.push(1,0);continue} // Warsh does not count the basmala of al-Fatiha
const w=[].concat(convertAyahSpan(s,a,'Hafs','Warsh')[1]);if(w[0]>last)r.push(a,r.length?at[w[0]]:0);last=Math.max(last,w.at(-1))}
if(last!==t.length)throw Error('verse count '+s);for(let k=3;k<r.length;k+=2)if(!(r[k]>r[k-2]))throw Error('order '+s);return r});
fs.writeFileSync(new URL('../quran/harraz.json',import.meta.url),JSON.stringify(out));console.log(out.reduce((n,r)=>n+(r?r.length/2:0),0),'entries');
