const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
for(const [m,w,h,n] of [['v',1080,1920,'fundo_pedrinho_celular'],['w',2560,1440,'fundo_pedrinho_banner']]){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file://'+__dirname+'/fundo_pedrinho.html?m='+m);await p.waitForFunction('window.READY');await p.screenshot({path:__dirname+`/${n}.png`});await p.close();}
await b.close();})();
