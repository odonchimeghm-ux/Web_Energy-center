import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=fileURLToPath(new URL('../../',import.meta.url));
const page=path.join(root,'public/shildeg-jil-2027');
const html=await readFile(path.join(page,'index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1]).filter(s=>!s.includes(':')&&!s.startsWith('/')).map(s=>s.split('?')[0]);
for(const ref of refs)await stat(path.join(page,ref));
const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
for(const [,id]of html.matchAll(/href="#([^"]+)"/g))if(!ids.has(id))throw new Error('Missing anchor '+id);
const mount=path.join(root,'components/shildeg-jil-2027/mount-energy-page.js');
for(const f of [path.join(page,'app.js')]){
 const res=spawnSync(process.execPath,['--check',f],{encoding:'utf8'});
 if(res.status!==0)throw new Error(res.stderr);
}
const before=await readFile(mount,'utf8');
spawnSync(process.execPath,[path.join(root,'tools/shildeg-jil-2027/sync-embed.mjs')]);
if(before.replaceAll('\r\n','\n')!==await readFile(mount,'utf8'))throw new Error('Mount module was stale; it has now been regenerated. Review and commit it.');
if((html.match(/name="workshop-date"/g)||[]).length!==5)throw new Error('Expected five workshop date choices.');
if(!html.includes('89,000')||!html.includes('49,000'))throw new Error('Missing prices.');
console.log('PASS: relative files, anchors, JavaScript syntax, five dates, prices and synchronized modules.');
