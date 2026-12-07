const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});
for(const v of ['a','b']){await p.goto('file://'+__dirname+'/grupo_promos.html?v='+v);await p.waitForFunction('window.READY');
await p.screenshot({path:__dirname+`/foto_grupo_promos_${v}.png`});}
await b.close();})();
