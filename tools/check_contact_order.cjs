const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
for(const file of ['index.html','reservation.html','mentions-legales.html','confidentialite.html','404.html']){
 const dom=new JSDOM(fs.readFileSync(file,'utf8'));
 for(const group of dom.window.document.querySelectorAll('.cover-links,.footer-links')){
  const links=[...group.querySelectorAll('a')];
  const phone=links.findIndex(a=>a.getAttribute('href')==='tel:+33143490593');
  const instagram=links.findIndex(a=>a.getAttribute('href')==='https://www.instagram.com/lacolline.gambetta');
  assert(phone>=0&&instagram>=0,file+' : deux contacts conservés');
  assert(phone<instagram,file+' : téléphone avant Instagram');
 }
 dom.window.close();console.log('✓ Ordre des contacts :',file);
}
