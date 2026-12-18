// Versions mobiles uniquement : originaux et cadrages conservés, aucune génération d'image.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const ROOT=path.resolve(__dirname,'..');
(async()=>{
 const file=path.join(ROOT,'index.html');let html=fs.readFileSync(file,'utf8'),before=0,after=0,count=0;
 const tags=[...html.matchAll(/<article\b[^>]*class="food-card [^"]*"[^>]*data-photo="([^"]+)"[^>]*>/g)];
 for(const match of tags){
  const original=match[1],source=original.split('?')[0];
  const target='assets/plats/mobile/'+path.basename(source,path.extname(source))+'.webp';
  fs.mkdirSync(path.dirname(path.join(ROOT,target)),{recursive:true});
  await sharp(path.join(ROOT,source)).rotate().resize({width:800,withoutEnlargement:true}).webp({quality:78,effort:6}).toFile(path.join(ROOT,target));
  before+=fs.statSync(path.join(ROOT,source)).size;after+=fs.statSync(path.join(ROOT,target)).size;count++;
  const url=target+(original.includes('?')?'?'+original.split('?')[1]:'');
  const tag=match[0].replace(/ data-photo-mobile="[^"]*"/,'').replace(/>$/,' data-photo-mobile="'+url+'">');
  html=html.replace(match[0],tag);
 }
 fs.writeFileSync(file,html);
 console.log(`${count} photos mobiles : ${before} → ${after} octets (${Math.round((1-after/before)*100)} % de moins)`);
})().catch(e=>{console.error(e);process.exitCode=1;});
