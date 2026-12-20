import {readFile as read,writeFile} from 'node:fs/promises';
// Windows-ийн CRLF мөрийн төгсгөлөөс үл хамааран ижил үр дүн гарна
const readFile=async f=>(await read(f,'utf8')).replaceAll('\r\n','\n');
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../../',import.meta.url));
const page=path.join(root,'public/shildeg-jil-2027');
const html=await readFile(path.join(page,'index.html'),'utf8');
let markup=html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1];
if(!markup)throw new Error('index.html must contain one body.');
markup=markup.replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi,'').replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi,'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<a\b[^>]*class="skip"[^>]*>[\s\S]*?<\/a>/gi,'');
// Хуудасны гаднах layout өөрийн <main>-тэй тул давхардуулахгүй
markup=markup.replace('<main id="main">','<div id="main">').replace('</main>','</div>');
let css=await readFile(path.join(page,'style.css'),'utf8');
css=css.replaceAll(':root',':host').replace(/(?<![\w-])html(?![\w-])/g,'.energy-page').replace(/(?<![\w-])body(?![\w-])/g,'.energy-page');
let logic=await readFile(path.join(page,'app.js'),'utf8');
logic=logic.split('// The embedded page is static:')[0].replace(/^\(\(\)=>\{\n/,'').replaceAll('document.querySelectorAll','root.querySelectorAll').replaceAll('document.querySelector','root.querySelector').replaceAll('src=item.image','src=asset(item.image)');
const template=await readFile(path.join(root,'tools/shildeg-jil-2027/mount-template.js.txt'),'utf8');
const output=template.replace('__PAGE_MARKUP__',()=>JSON.stringify(markup)).replace('__PAGE_CSS__',()=>JSON.stringify(css)).replace('__PAGE_LOGIC__',()=>logic);
await writeFile(path.join(root,'components/shildeg-jil-2027/mount-energy-page.js'),output);
console.log('Updated components/shildeg-jil-2027/mount-energy-page.js');
