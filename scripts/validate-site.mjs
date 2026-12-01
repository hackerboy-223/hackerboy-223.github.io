/* Run: node scripts/validate-site.mjs — offline checks, no dependencies.
   Also auto-synchronizes window.HB_AVAILABLE_MEDIA in js/site.js whenever real media files exist in media/. */
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,dirname,join,relative,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pages=['index.html','about.html','cv.html','projects.html','exploits.html','lab.html','404.html',
 'projects/diamond-block.html','projects/hackerboy-gpt.html','projects/hope.html','projects/fable-5.html','projects/zerocode.html',
 ...Array.from({length:8},(_,i)=>'posts/post'+(i+1)+'.html'),'posts/hackerboy.html'];
const caseStudyPages=['projects/zerocode.html','projects/diamond-block.html','projects/hackerboy-gpt.html','projects/hope.html','projects/fable-5.html'];
const issues=[];
let checks=0;
const read=path=>readFile(join(root,path),'utf8');

function check(ok,message){checks++;if(!ok)issues.push(message);}

// Auto-discover real media assets (.webp, .png, .jpg, .jpeg, .mp4, .webm) inside media/
async function listMediaFiles(dir){
 const out=[];
 if(!existsSync(dir))return out;
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const full=join(dir,entry.name);
  if(entry.isDirectory()){
   out.push(...await listMediaFiles(full));
  }else if(/\.(?:webp|png|jpe?g|mp4|webm)$/i.test(entry.name)){
   out.push(relative(root,full).split(sep).join('/'));
  }
 }
 return out.sort();
}

const discoveredMedia=await listMediaFiles(join(root,'media'));
const siteJsPath=join(root,'js/site.js');
const siteJsRaw=await readFile(siteJsPath,'utf8');
const mediaLine=`window.HB_AVAILABLE_MEDIA = ${JSON.stringify(discoveredMedia)};`;
if(/window\.HB_AVAILABLE_MEDIA\s*=\s*[^;]+;/.test(siteJsRaw)){
 const updatedSiteJs=siteJsRaw.replace(/window\.HB_AVAILABLE_MEDIA\s*=\s*[^;]+;/,mediaLine);
 if(updatedSiteJs!==siteJsRaw)await writeFile(siteJsPath,updatedSiteJs,'utf8');
}

async function imageSignatureMatches(file){
 const bytes=await readFile(file);
 const extension=extname(file).toLowerCase();
 if(extension==='.png')return bytes.length>=8&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(['.jpg','.jpeg','.jfif'].includes(extension))return bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(extension==='.webp')return bytes.length>=12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP';
 if(extension==='.svg')return bytes.toString('utf8',0,2048).includes('<svg');
 if(extension==='.pdf')return bytes.length>=5&&bytes.toString('ascii',0,5)==='%PDF-';
 return true;
}

for(const path of pages){
 const html=await read(path),prefix=path.includes('/')?'../':'';
 check(html.includes('hack8080.png'),path+': original H@CKERBOY logo is present');
 check(!html.includes('hackerboy-mark.svg'),path+': no temporary replacement logo remains');
 const markup=html.replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
 check(html.includes(prefix+'styles/styles.css?v=16')||html.includes('/styles/styles.css?v=16'),path+': local system-font stylesheet');
 check(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html),path+': no external web fonts');
 check(html.includes(prefix+'images/hack8080.png')||html.includes('/images/hack8080.png'),path+': original H@CKERBOY favicon');
 check(html.includes(prefix+'styles/diamond-editorial.css')||html.includes('/styles/diamond-editorial.css'),path+': theme stylesheet');
 check(html.includes(prefix+'js/experience.js')||html.includes('/js/experience.js'),path+': UI controls');
 check(html.includes(prefix+'js/immersive.js')||html.includes('/js/immersive.js'),path+': scrolling');
 check((markup.match(/<\/html>/gi)||[]).length===1,path+': closing HTML tag');
 if(path!=='404.html'){
  check(html.includes('lab.html'),path+': 8-item navigation includes Laboratoire (lab.html)');
 }
 for(const m of markup.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi))
   check(/\brel=["'][^"']*\bnoopener\b/.test(m[0]),path+': safe external link');
 for(const match of markup.matchAll(/<img\b[^>]*>/gi)){
  const tag=match[0],src=tag.match(/\bsrc=["']([^"']+)["']/i)?.[1]||'';
  check(/\balt=["'][^"']*["']/i.test(tag),path+': image alt text');
  check(/\bwidth=["']?\d+["']?/i.test(tag)&&/\bheight=["']?\d+["']?/i.test(tag),path+': image dimensions');
  check(!/^https?:\/\//i.test(src),path+': local image source');
 }
 const socialImage=markup.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i)?.[1];
 if(socialImage){
  check(/^https:\/\//i.test(socialImage),path+': absolute Open Graph image URL');
  check(/\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(socialImage),path+': raster social preview');
  check((markup.match(/property=["']og:image:alt["']/gi)||[]).length===1,path+': one Open Graph image description');
  check((markup.match(/property=["']og:image:width["']/gi)||[]).length<=1,path+': unique Open Graph image width');
  check((markup.match(/property=["']og:image:height["']/gi)||[]).length<=1,path+': unique Open Graph image height');
  check((markup.match(/name=["']twitter:image["']/gi)||[]).length===1,path+': Twitter image');
  try{
   const socialUrl=new URL(socialImage);
   if(socialUrl.hostname==='hackerboy-223.vercel.app'){
    const socialAsset=resolve(root,'.'+decodeURIComponent(socialUrl.pathname));
    check(existsSync(socialAsset),path+': Open Graph image exists locally');
    if(existsSync(socialAsset))check(await imageSignatureMatches(socialAsset),path+': Open Graph image format matches its extension');
   }
  }catch(error){issues.push(path+': invalid Open Graph image URL');}
 }
 for(const match of markup.matchAll(/(?<![-\w])(?:href|src|data-fallback)=["']([^"']+)["']/gi)){
  const uri=match[1];
  if(!uri||uri[0]==='#'||/^(https?:|mailto:|tel:|data:|javascript:)/i.test(uri))continue;
  const cleaned=uri.split(/[?#]/)[0];if(!cleaned)continue;
  const dest=cleaned.startsWith('/')?join(root,cleaned.replace(/^\/+/,'')):resolve(dirname(join(root,path)),cleaned);
  if(dest!==root&&!dest.startsWith(root+sep)){issues.push(path+': link outside project: '+uri);continue;}
  const found=existsSync(dest)||existsSync(join(dest,'index.html'));
  check(found,path+': local asset '+uri);
  if(found&&['.png','.jpg','.jpeg','.jfif','.webp','.svg','.pdf'].includes(extname(dest).toLowerCase()))
   check(await imageSignatureMatches(dest),path+': asset bytes match extension '+uri);
 }
 // Verify [data-media-slot] target directories exist inside media/
 for(const match of markup.matchAll(/\bdata-media-(?:src|poster)=["']([^"']+)["']/gi)){
  const mediaRel=match[1].replace(/^\.?\//,'');
  const mediaDir=dirname(join(root,mediaRel));
  check(existsSync(mediaDir),path+': media slot directory exists for '+mediaRel);
 }
}

// Verify all 5 case studies follow the 15-section engineering template & include media slots
for(const csPath of caseStudyPages){
 const csHtml=await read(csPath);
 check(csHtml.includes('01 · Présentation')&&csHtml.includes('15 · Liens vers les ressources publiques'),csPath+': 15-section case study structure');
 check(csHtml.includes('data-media-slot="screenshot"'),csPath+': screenshot media slots prepared');
 check(csHtml.includes('data-media-slot="video"'),csPath+': video media slot prepared');
}

for(let i=1;i<=8;i++){
 const page=await read('posts/post'+i+'.html');
 check(page.includes('id="guide-post'+i+'"'),'post'+i+': guided lab');
 check(page.includes('data-course-complete="post'+i+'"'),'post'+i+': progress');
}

const home=await read('index.html');
check(home.includes('id="apprendre"'),'home: Espace B lab gateway');
check(home.includes('lab-gateway-card'),'home: streamlined lab gateway card');
check(home.includes('data-hb3d-scroll'),'home: Apple product stage showcase');
check(home.includes('styles/immersive-3d.css'),'home: stage showcase stylesheet');
check(home.includes('js/immersive-3d.js'),'home: stage showcase script');
check(home.includes('images/diamond-block-product.jpg'),'home: local Diamond Block product image');
check(home.includes('images/hack8080.png'),'home: original H@CKERBOY brand mark');
check(home.includes('href="./cv.html"'),'home: direct CV link');
check(home.includes('href="./cv-drissa-diarra.pdf"'),'home: direct PDF CV download link');

const lab=await read('lab.html');
check(lab.includes('id="apprendre"')&&lab.includes('id="ateliers"')&&lab.includes('id="articles"'),'lab: Espace B sections present');
check(lab.includes('images/javascript-learning.svg'),'lab: JavaScript article artwork');
check(lab.includes('images/python-learning.svg'),'lab: Python article artwork');

const about=await read('about.html');
check(about.includes('data-media-slot="portrait"'),'about: reserved portrait media slot');

const cv=await read('cv.html');
check(cv.includes('id="cv-print"'),'CV: print and save as PDF action');
check(cv.includes('href="./cv-drissa-diarra.pdf"'),'CV: direct PDF download button');
check(cv.includes('ZeroCode')&&cv.includes('Diamond Block'),'CV: selected project evidence');
check(cv.includes('Lycée Technique de Bamako'),'CV: education');
check(cv.includes('MaliBots Challenge 2025'),'CV: verified distinction');

check(existsSync(join(root,'data/cv.json')),'CV: structured data/cv.json exists');
check(existsSync(join(root,'cv-drissa-diarra.pdf'))&&await imageSignatureMatches(join(root,'cv-drissa-diarra.pdf')),'CV: valid A4 PDF file cv-drissa-diarra.pdf exists');
check(existsSync(join(root,'media/README.md')),'Media: media/README.md guide exists');
check(existsSync(join(root,'media/portrait/README.md')),'Media: media/portrait/README.md guide exists');
check(existsSync(join(root,'images/hack8080.png')),'Brand: original PNG logo asset');
check(existsSync(join(root,'icon/hack8080.ico')),'Brand: original ICO icon asset');
check(existsSync(join(root,'images/diamond-block-product.jpg')),'Diamond Block: local product image');
check(existsSync(join(root,'images/javascript-learning.svg')),'JavaScript: local article artwork');
check(existsSync(join(root,'images/python-learning.svg')),'Python: local article artwork');

const legacyCss=await read('styles/legacy.css');
check(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(legacyCss),'legacy CSS: no external font import');
check((await read('styles/styles.css')).includes("legacy.css?v=13"),'styles: refreshed local legacy stylesheet');
const zeroCode=await read('projects/zerocode.html');
check(zeroCode.includes('images/portfolio-ai.jpg'),'ZeroCode: raster social preview');
check(!zeroCode.includes('project-fable-5.jpg'),'ZeroCode: no Fable 5 image reuse');
check((await read('posts/post5.html')).includes('javascript-learning.svg'),'JavaScript: matching article artwork');
check((await read('posts/post6.html')).includes('python-learning.svg'),'Python: matching article artwork');

const sitemap=await read('sitemap.xml');
check(sitemap.includes('https://hackerboy-223.vercel.app/lab.html'),'sitemap: Espace B lab.html listed');
check(sitemap.includes('images/diamond-block-product.jpg'),'sitemap: local Diamond Block image');
check(!sitemap.includes('drissa-fashion.vercel.app/hero-fashion.png'),'sitemap: no external Diamond Block image');
check(sitemap.includes('images/program.webp'),'sitemap: correctly named WebP artwork');
check(!sitemap.includes('images/program.png'),'sitemap: no mislabeled WebP image');
check(sitemap.includes('images/hack8080.png')&&!sitemap.includes('images/hack8080.jpg'),'sitemap: correct H@CKERBOY image format');
for(const match of sitemap.matchAll(/<image:loc>(https:\/\/hackerboy-223\.vercel\.app\/images\/[^<]+)<\/image:loc>/gi)){
 const imageUrl=new URL(match[1]);
 const imageFile=resolve(root,'.'+decodeURIComponent(imageUrl.pathname));
 check(existsSync(imageFile),'sitemap: image asset '+imageUrl.pathname);
 if(existsSync(imageFile))check(await imageSignatureMatches(imageFile),'sitemap: image bytes match extension '+imageUrl.pathname);
}

const immersive=await read('js/immersive-3d.js');
check(immersive.includes("!('IntersectionObserver' in window)"),'immersive: observer fallback');
check(immersive.includes("card.removeAttribute('tabindex')"),'immersive: static keyboard access');
for(const file of ['js/site.js','js/experience.js','js/immersive.js','js/immersive-3d.js']){
 try{new Script(await read(file),{filename:file});checks++;}catch(e){issues.push(file+': '+e.message);}
}
for(const file of ['styles/legacy.css','styles/apple.css','styles/components.css','styles/course.css','styles/cohesion.css','styles/experience.css','styles/diamond-editorial.css','styles/immersive.css','styles/immersive-3d.css']){
 const css=await read(file);
 check((css.match(/{/g)||[]).length===(css.match(/}/g)||[]).length,file+': balanced braces');
}

if(issues.length){
 console.error('FAIL: '+issues.length+' issues across '+checks+' checks');
 issues.forEach(message=>console.error('  '+message));
 process.exitCode=1;
}else console.log('PASS: '+checks+' checks across '+pages.length+' HTML pages.');
