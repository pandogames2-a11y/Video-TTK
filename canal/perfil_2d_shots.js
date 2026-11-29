const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});
for(const v of ['a','b']){await p.goto('file://'+__dirname+'/perfil_2d.html?v='+v);await p.waitForFunction('window.READY');
await p.screenshot({path:__dirname+`/foto_perfil_pedrinho_2d_${v}.png`});}
await b.close();})();
