'use strict'
const fs=require('node:fs'),path=require('node:path')
const {P,root,read}=require('../study/lib')
const file=f=>fs.readFileSync(path.join(root,f),'utf8')
function build() {
  const study={holdout:read('holdout.json'),stress:read('stress.json'),demo:file('examples/synthetic.csv'),trips:file('examples/observer.csv')}
  const script='(function(){\n"use strict";\nglobalThis.protocol='+JSON.stringify(P)+';\n'+
    ['src/marks.js','src/flight.js','src/log.js','site/draw.js'].map(file).join('\n;')+
    '\n;const study='+JSON.stringify(study)+';\n'+file('site/app.js')+'\n;'+file('site/camera.js')+'\n})();'
  const style=(file('site/styles.css')+'\n').replace('@@FONT@@',fs.readFileSync(path.join(root,'site/SourceSerif4-Regular.woff2')).toString('base64'))
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  const html=file('site/page.html')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,(_,en,zh)=>'<span data-en="'+escape(en)+'" data-zh="'+escape(zh)+'">'+escape(en)+'</span>')
    .replace(/<option value="([^"]+)">(<span data-en=[^>]+>)([^<]+)<\/span><\/option>/g,
      (_,value,span,name)=>'<option value="'+value+'"'+span.slice(5)+name+'</option>')
    .replace('</head>',()=>'<script type="text/plain" id="licenses">\n'+file('LICENSE')+'\n'+file('site/OFL.txt')+'</script>\n</head>')
    .replace('@@CSS@@',()=>style).replace('@@JS@@',()=>script);
  if(html.includes('@@')||script.toLowerCase().includes('</script'))throw Error('Template failure');
  fs.writeFileSync(path.join(process.env.MUD_OUT||root,'index.html'),html);
}
module.exports=build;
if(require.main===module)build();
