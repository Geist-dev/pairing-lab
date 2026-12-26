const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
try {
 const p=await browser.newPage({viewport:{width:1280,height:950}}),errors=[],requests=[];p.setDefaultTimeout(5000);
 p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
 await p.goto(pathToFileURL(__dirname+'/index.html').href);await p.locator('#pairplot').waitFor();
 let delta=await p.locator('#delta').innerText(),uci=await p.locator('#uci').innerText(),first=await p.locator('#pci').innerText(),x1=Number(await p.locator('#unpaired-ci-line').getAttribute('x1'));
 assert.equal(delta,'0.45');assert(Number(await p.locator('#corr').innerText())>.8);
 await p.screenshot({path:__dirname+'/docs/desktop.png',fullPage:true});
 await p.getByRole('button',{name:'Opposite ranks'}).click();assert.equal(await p.locator('#delta').innerText(),delta);assert.equal(await p.locator('#uci').innerText(),uci);assert.notEqual(await p.locator('#pci').innerText(),first);assert(Number(await p.locator('#corr').innerText())<-.8);assert(Math.abs(Number(await p.locator('#unpaired-ci-line').getAttribute('x1'))-x1)<1e-8);
 await p.getByRole('button',{name:'Shuffle pairs'}).click();assert.equal(await p.locator('#mixed').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('#uci').innerText(),uci);
 await p.getByRole('button',{name:'New values'}).click();assert.equal(await p.locator('#delta').innerText(),delta);
 await p.locator('#n').selectOption('48');assert.notEqual(await p.locator('#uci').innerText(),uci);
 const before=await p.locator('#ucover').innerText();await p.locator('#rho').fill('-0.8');assert.equal(await p.locator('#rho-display').innerText(),'-0.80');assert.notEqual(await p.locator('#ucover').innerText(),before);
 await p.locator('#sim-n').selectOption('24');await p.getByRole('button',{name:'Repeat simulation'}).click();
 assert.match(await p.locator('#pcover').innerText(),/^\d+\.\d%$/);
 await p.setViewportSize({width:375,height:812});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false);await p.screenshot({path:__dirname+'/docs/mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);console.log('PASS: desktop/mobile controls, fixed margins, changed intervals, simulation, no page errors or external HTTP requests.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
