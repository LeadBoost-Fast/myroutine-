// Exercises the optional design in the real app JS without launching a browser.
// Stub DOM/storage, synthetic user record. Never touches production data, network or sync.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),test=require('node:test');
const root=path.join(__dirname,'..'),page=fs.readFileSync(path.join(root,'index.html'),'utf8'),scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]),plan=fs.readFileSync(path.join(root,'plan.json'),'utf8');
const app=scripts.at(-1).split('/* ===== запуск ===== */')[0];
const make=(saved,wide=false,reduced=false)=>{
 const kv=new Map([['rutina-plan',plan],['routine1',JSON.stringify({v:3,days:{'2099-01-01':{sleep:8}},work:{shifts:{'2099-01-01':100}},cash:{start:100,inc:[],fix:[]}})],['rutina-bg','off']]);
 if(saved)kv.set('rutina-design',saved);
 const nodes=new Map(),listeners={};
 function el(){let C=new Set();return {dataset:{},style:{setProperty(){}},classList:{contains(v){return C.has(v)},add(v){C.add(v)},remove(v){C.delete(v)},toggle(v,k){if(k)C.add(v);else C.delete(v)}},addEventListener(){},querySelector(){return el()},querySelectorAll(){return []},getBoundingClientRect(){return {top:0,bottom:0,left:0,width:0}},focus(){},pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()},getAttribute(){return null},setAttribute(){},removeAttribute(){},before(){},append(){},matches(){return false},contains(){return false},innerHTML:'',children:[],readyState:2,currentTime:0,paused:true,media:'not all'}}
 const doc={querySelector(q){if(!nodes.has(q))nodes.set(q,el());return nodes.get(q)},querySelectorAll(){return []},addEventListener(t,f){(listeners[t]??=[]).push(f)},getElementById(id){return this.querySelector('#'+id)},documentElement:el(),head:el(),body:el(),hidden:false,createElement:el};
 const c={document:doc,localStorage:{getItem(k){return kv.get(k)||null},setItem(k,v){kv.set(k,v)},removeItem(k){kv.delete(k)}},navigator:{},location:{protocol:'http:',hash:''},history:{},addEventListener(){},matchMedia(q){return {matches:q.includes('min-width')?wide:q.includes('reduced-motion')?reduced:false,addEventListener(){}}},performance:{now:()=>0},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},innerWidth:wide?1440:390,innerHeight:wide?900:844,scrollY:0,console,window:{},crypto:require('crypto').webcrypto,Date,Math,JSON,Map,Set,TextEncoder,TextDecoder};
 vm.createContext(c);vm.runInContext(scripts[0],c);vm.runInContext(app,c);
 const run=s=>vm.runInContext(s,c);
 const click=async(a,v)=>{for(const fn of listeners.click||[])await fn({target:{closest(){return{dataset:{a,v}}}}})};
 return{doc,kv,run,click};
};
test('default Horizon stays default; one-click Atlas choice and back are presentation only',async()=>{
 const x=make();x.run('render();save()');const before=x.kv.get('routine1');
 assert.equal(x.doc.documentElement.dataset.design,'horizon');
 assert.equal(x.doc.getElementById('atlas-style').media,'not all');
 assert.equal(x.run('VSRC()'),'media/kosmos.mp4');
 assert.equal(x.run('activeBg()'),'off');
 const H=x.run('vHome()');assert.ok(H.indexOf('class="oc')<H.indexOf('План на сегодня'));
 x.run('settings()');assert.match(x.doc.querySelector('#sheet').innerHTML,/Горизонт.*АТЛАС/);
 await x.click('design','atlas');
 assert.equal(x.doc.documentElement.dataset.design,'atlas');
 assert.equal(x.doc.getElementById('atlas-style').media,'all');
 assert.equal(x.kv.get('rutina-design'),'atlas');
 assert.equal(x.run('VSRC()'),'media/atlas-cosmos.mp4');
 assert.equal(x.run('activeBg()'),'film');
 const P=x.run('vHome()');assert.ok(P.indexOf('План на сегодня')<P.indexOf('class="oc'));
 await x.click('bg','off');assert.equal(x.run('activeBg()'),'off');assert.equal(x.doc.querySelector('#space-edit').paused,true);await x.click('bg','film');assert.equal(x.run('activeBg()'),'film');assert.equal(x.run('VSRC()'),'media/atlas-cosmos.mp4');await x.click('bg','still');assert.equal(x.run('activeBg()'),'still');assert.equal(x.kv.get('rutina-bg'),'off');assert.equal(x.kv.get('rutina-atlas-bg'),'still');
 assert.equal(x.doc.querySelector('#space-edit').paused,true);
 await x.click('design','horizon');
 assert.equal(x.doc.getElementById('atlas-style').media,'not all');assert.equal(x.run('activeBg()'),'off');assert.equal(x.run('VSRC()'),'media/kosmos.mp4');
 assert.equal(x.kv.get('routine1'),before);
});
test('reload honors selected design and operating-system reduced-motion only for optional Atlas',()=>{
 const p=make('atlas',true,true);assert.equal(p.doc.getElementById('atlas-style').media,'all');assert.equal(p.run('VSRC()'),'media/atlas-cosmos.mp4');assert.ok(p.run('calmMQ.matches'));assert.equal(p.doc.querySelector('#space-edit').paused,true);
 const h=make('horizon',true,true);assert.equal(h.doc.getElementById('atlas-style').media,'not all');assert.equal(h.run('VSRC()'),'media/kosmos-wide.mp4');assert.equal(h.run('calmMQ.matches'),false);
});
test('both designs still generate every section and calendar view',()=>{
 const views=['vHome()','tab.food="menu";vFood()','tab.food="stock";vFood()','tab.food="shop";vFood()','tab.food="prep";vFood()','tab.sport="gym";vSport()','tab.sport="sleep";vSport()','tab.sport="prog";vSport()','tab.money="now";vMoney()','tab.money="spend";vMoney()','tab.money="buy";vMoney()','vWork()','vCal()','vSetup()','calMode="day";calCard()','calMode="week";calCard()','calMode="month";calCard()'];
 for(const mode of ['horizon','atlas'])for(const wide of [false,true]){
  const x=make(mode,wide);views.forEach(v=>assert.ok(x.run(v).length>100,mode+': '+v));
 }
});

test('legacy rejected design preference migrates to Horizon',()=>{const x=make('polar');assert.equal(x.doc.documentElement.dataset.design,'horizon');assert.equal(x.kv.get('rutina-design'),'horizon')});

test('film palette follows each scene and dissolves back into the first',()=>{
 const x=make('atlas');
 assert.equal(x.run('sceneAt(0).rgb.join()'),'221,215,238');
 assert.equal(x.run('sceneAt(40).rgb.join()'),'197,224,210');
 assert.equal(x.run('sceneAt(49.5).first'),.5);
 assert.equal(x.run('sceneAt(50).rgb.join()'),x.run('sceneAt(0).rgb.join()'));
 assert.equal(x.run('sceneAt(5.25).first'),1);
 assert.equal(x.run('sceneAt(6.25).first'),0);
});
