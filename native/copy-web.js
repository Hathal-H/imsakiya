// Copies the web app from the repository root into www/, which Capacitor packs into the app.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),www=path.join(__dirname,'www');
fs.rmSync(www,{recursive:true,force:true});fs.mkdirSync(www);
for(const f of['index.html','adhan.umd.min.js','adhan.LICENSE.txt','manifest.webmanifest','icon-192.png','icon-512.png','cities.txt','quran.js','dhikr.js','dhikr.json','dhikr.LICENSE.txt','quran','fonts'])fs.cpSync(path.join(root,f),path.join(www,f),{recursive:true});
