/* Run: node scripts/validate-site.mjs — offline checks, no dependencies.
   Also auto-synchronizes window.HB_AVAILABLE_MEDIA in js/site.js whenever real media files exist in media/. */
import {readFile,writeFile,readdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {resolve,dirname,join,relative,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Script} from 'node:vm';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pages=['index.html','competences.html','certifications.html','contact.html','about.html','cv.html','projects.html','lab.html','404.html',
 'projects/diamond-block.html','projects/hackerboy-gpt.html','projects/hope.html','projects/fable-5.html','projects/zerocode.html',
 ...Array.from({length:8},(_,i)=>'posts/post'+(i+1)+'.html'),'posts/hackerboy.html'];
const caseStudyPages=['projects/zerocode.html','projects/diamond-block.html','projects/hackerboy-gpt.html','projects/hope.html','projects/fable-5.html'];
const refreshPages = pages;
const caseStudyPublicLinks={
 'projects/zerocode.html':'https://github.com/hackerboy-223/zerocode',
 'projects/diamond-block.html':'https://drissa-fashion.vercel.app/',
 'projects/hackerboy-gpt.html':'https://hackerboy-gpt.netlify.app',
 'projects/hope.html':'#server',
 'projects/fable-5.html':'#server'
};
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
 check(html.includes('class="skip-link"'),path+': keyboard skip link is present');
 check(!html.includes('hackerboy-mark.svg'),path+': no temporary replacement logo remains');
 check(html.includes('styles/minimal.css?v=8')||html.includes('/styles/minimal.css?v=8'),path+': local minimal stylesheet');
 if(refreshPages.includes(path))check(html.includes('portfolio-refresh.css?v=3'),path+': portfolio refresh stylesheet');
 check(/<link\b(?=[^>]*\brel=["']stylesheet["'])(?=[^>]*\bhref=["'][^"']*site-unification\.css(?:\?v=3)?["'])[^>]*>/i.test(html),path+': shared design system is loaded');
 if(path==='index.html'){
  check(html.includes('hero-studio-portrait')&&html.includes('images/drissa-diarra.webp'),'index.html: personal portrait hero is present');
  check(html.includes('tools-strip'),'index.html: technologies are listed');
  check(html.includes('work-feature'),'index.html: featured project section is present');
  check(!html.includes('featured-terminal')&&!html.includes('terminal-preview'),'index.html: no simulated application preview remains');
  check(!html.includes('directory-list')||!/>0[1-7]</.test(html),'index.html: no decorative sequence numbers');
 }
 if(path==='projects.html'){
  check(html.includes('project-wordmark'),'projects.html: ZeroCode uses a plain project wordmark');
  check(!html.includes('terminal-preview'),'projects.html: no simulated terminal mockup');
 }
 if(path==='projects/zerocode.html'){
  check(html.includes('zerocode-cover-plain'),'projects/zerocode.html: simple project cover is present');
  check(!html.includes('zerocode-art'),'projects/zerocode.html: no simulated application interface');
 }
 check(!/fonts\.googleapis\.com|fonts\.gstatic\.com/i.test(html),path+': no external web fonts');
 check(html.includes(prefix+'images/hack8080.png')||html.includes('/images/hack8080.png'),path+': original H@CKERBOY favicon');
 check(html.includes('js/minimal.js')||html.includes('js/site.js'),path+': local UI script');
 if(path!=='404.html') check(/portfolio-pages\.css\?v=3/.test(html),path+': shared visual system is loaded');
 check((markupCount(html,'</html>'))===1,path+': closing HTML tag');
 if(path!=='404.html'){
  check(/<title>[^<]{8,}<\/title>/i.test(html),path+': descriptive page title');
  const description=html.match(/<meta name="description" content="([^"]+)"/i)?.[1]||'';
  check(description.length>=70&&description.length<=260,path+': useful meta description length');
  check(html.includes('<link rel="canonical" href="https://hackerboy-223.vercel.app/'),path+': absolute canonical URL');
  check(html.includes('application/ld+json'),path+': structured data is present');
  check(html.includes('property="og:image"'),path+': social preview image is present');
 }
 if(path!=='404.html'){
  check(html.includes('lab.html'),path+': navigation includes Laboratoire (lab.html)');
  check(html.includes('application/rss+xml'),path+': RSS feed declared in the head');
 }
 for(const m of html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi))
   check(/\brel=["'][^"']*\bnoopener\b/.test(m[0]),path+': safe external link');
 for(const match of html.matchAll(/<img\b[^>]*>/gi)){
  const tag=match[0],src=tag.match(/\bsrc=["']([^"']+)["']/i)?.[1]||'';
  check(/\balt=["'][^"']*["']/i.test(tag),path+': image alt text');
  check(/\bwidth=["']?\d+["']?/i.test(tag)&&/\bheight=["']?\d+["']?/i.test(tag),path+': image dimensions');
  check(!/^https?:\/\//i.test(src),path+': local image source');
 }
 // JSON-LD blocks must parse as valid JSON
 for(const match of html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)){
  try{JSON.parse(match[1]);checks++;}catch(error){issues.push(path+': invalid JSON-LD block');}
 }
 const socialImage=html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i)?.[1];
 if(socialImage){
  check(/^https:\/\//i.test(socialImage),path+': absolute Open Graph image URL');
  check(/\.(?:png|jpe?g|webp)(?:[?#].*)?$/i.test(socialImage),path+': raster social preview');
  check((html.match(/property=["']og:image:alt["']/gi)||[]).length===1,path+': one Open Graph image description');
  check((html.match(/property=["']og:image:width["']/gi)||[]).length<=1,path+': unique Open Graph image width');
  check((html.match(/property=["']og:image:height["']/gi)||[]).length<=1,path+': unique Open Graph image height');
  check((html.match(/name=["']twitter:image["']/gi)||[]).length===1,path+': Twitter image');
  try{
   const socialUrl=new URL(socialImage);
   if(socialUrl.hostname==='hackerboy-223.vercel.app'){
    const socialAsset=resolve(root,'.'+decodeURIComponent(socialUrl.pathname));
    check(existsSync(socialAsset),path+': Open Graph image exists locally');
    if(existsSync(socialAsset))check(await imageSignatureMatches(socialAsset),path+': Open Graph image format matches its extension');
   }
  }catch(error){issues.push(path+': invalid Open Graph image URL');}
 }
 const markup=html.replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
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
}

function markupCount(html,needle){
 return html.replace(/<(pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi,'').split(needle).length-1;
}

// Verify all 5 case studies follow the 15-section engineering template & expose public evidence
for(const csPath of caseStudyPages){
 const csHtml=await read(csPath);
 check(csHtml.includes('01 · Présentation')&&csHtml.includes('15 · Liens vers les ressources publiques'),csPath+': 15-section case study structure');
 check(csHtml.includes('href="./cv.html"')||csHtml.includes('href="../cv.html"')||csHtml.includes('cv.html'),csPath+': link back to the CV');
 const publicLink=caseStudyPublicLinks[csPath];
 if(publicLink&&publicLink[0]!=='#')check(csHtml.includes(publicLink),csPath+': public demo or repository link present');
}

for(let i=1;i<=8;i++){
 const page=await read('posts/post'+i+'.html');
 check(page.includes('id="guide-post'+i+'"'),'post'+i+': guided lab');
 check(page.includes('data-course-complete="post'+i+'"'),'post'+i+': progress');
}

const home=await read('index.html');
check(home.includes('site-map-links'),'home: direct links to portfolio sections');
check(home.includes('work-section'),'home: projects are featured on the homepage');
check(home.includes('notes-section'),'home: latest articles are listed');
check(home.includes('href="./cv.html"'),'home: direct CV link');
check(home.includes('href="./cv-drissa-diarra.pdf"'),'home: direct PDF CV download link');
check(home.includes('hack8080.png'),'home: original H@CKERBOY brand mark');
check(home.includes('"@type":"Person"')&&home.includes('"@type":"WebSite"'),'home: Person and WebSite structured data');
check(home.includes('codé à la main'),'home: human-made footer note');

const lab=await read('lab.html');
check(lab.includes('id="apprendre"')&&lab.includes('id="ateliers"')&&lab.includes('id="articles"'),'lab: Espace B sections present');
check(lab.includes('images/javascript-learning.svg'),'lab: JavaScript article artwork');
check(lab.includes('images/python-learning.svg'),'lab: Python article artwork');

const about=await read('about.html');
check(about.includes('In English')&&about.includes('gold medal'),'about: English summary present');
check(about.includes('Colophon')&&about.includes('sans framework'),'about: colophon explains how the site is hand-built');
check(about.includes('github.com/hackerboy-223/hackerboy-223.github.io'),'about: open-source repository link');

const cv=await read('cv.html');
check(cv.includes('id="cv-print"'),'CV: print and save as PDF action');
check(cv.includes('href="./cv-drissa-diarra.pdf"'),'CV: direct PDF download button');
check(cv.includes('ZeroCode')&&cv.includes('Diamond Block'),'CV: selected project evidence');
check(cv.includes('Lycée Technique de Bamako'),'CV: education');
check(cv.includes('MaliBots Challenge 2025'),'CV: verified distinction');
check(cv.includes('Profile in English'),'CV: English summary present');

check(existsSync(join(root,'data/cv.json')),'CV: structured data/cv.json exists');
check(existsSync(join(root,'cv-drissa-diarra.pdf'))&&await imageSignatureMatches(join(root,'cv-drissa-diarra.pdf')),'CV: valid A4 PDF file cv-drissa-diarra.pdf exists');
check(existsSync(join(root,'media/README.md')),'Media: media/README.md guide exists');
check(existsSync(join(root,'media/portrait/README.md')),'Media: media/portrait/README.md guide exists');
check(existsSync(join(root,'images/hack8080.png')),'Brand: original PNG logo asset');
check(existsSync(join(root,'icon/hack8080.ico')),'Brand: original ICO icon asset');

// Deprecated routes redirect cleanly to their replacement pages.
const exploits=await read('exploits.html');
check(exploits.includes('url=./certifications.html')&&exploits.includes('certifications.html'),'exploits: redirect stub points to certifications');
const contactPage=await read('contact.html');
check(contactPage.includes('data-composer-mailto'),'contact: direct email action exists');
check(!/<a class="contact-page-card" href="mailto:[\\s\\S]*?<button/.test(contactPage),'contact: interactive copy button is not nested inside a link');

// Structured data files parse as JSON.
for(const jsonPath of ['data/cv.json','data/posts.json']){
 try{JSON.parse(await read(jsonPath));checks++;}catch(error){issues.push(jsonPath+': invalid JSON');}
}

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
for(const pagePath of pages.filter(page=>page!=='404.html')){
 const sitemapUrl='https://hackerboy-223.vercel.app/'+(pagePath==='index.html'?'':pagePath);
 check(sitemap.includes('<loc>'+sitemapUrl+'</loc>'),'sitemap: indexable page '+pagePath+' is listed');
}
check(sitemap.includes('<loc>https://hackerboy-223.vercel.app/cv-drissa-diarra.pdf</loc>'),'sitemap: downloadable CV PDF is listed');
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

for(const file of ['js/site.js','js/experience.js','js/immersive.js','js/minimal.js','js/gsap-motion.js']){
 try{new Script(await read(file),{filename:file});checks++;}catch(e){issues.push(file+': '+e.message);}
}
for(const file of ['styles/legacy.css','styles/apple.css','styles/components.css','styles/course.css','styles/cohesion.css','styles/experience.css','styles/diamond-editorial.css','styles/immersive.css','styles/minimal.css','styles/brand-polish.css','styles/portfolio-refresh.css','styles/site-unification.css','styles/portfolio-pages.css']){
 const css=await read(file);
 check((css.match(/{/g)||[]).length===(css.match(/}/g)||[]).length,file+': balanced braces');
}

if(issues.length){
 console.error('FAIL: '+issues.length+' issues across '+checks+' checks');
 issues.forEach(message=>console.error('  '+message));
 process.exitCode=1;
}else console.log('PASS: '+checks+' checks across '+pages.length+' HTML pages.');
