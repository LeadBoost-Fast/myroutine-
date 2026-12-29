// 3D-стол из настоящих фото. Scene(el).set(T): T = номер шага + доля шага
function Scene(root,B='',dim=0){ // dim: нижняя граница ночи, чтобы стол оставался тёмным, как весь сайт
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,pr=(t,a,b)=>cl((t-a)/(b-a)),R=Math.PI/180;
// монотонный сплайн: камера плывёт одним движением, без рывков
const spl=window.spl=(...P)=>{const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]);for(let i=0;i<n;i++)m[i]=i==0||i==n-1?0:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);return x=>{let i=0;while(i<n-2&&x>P[i+1][0])i++;const[a,u]=P[i],[b,v]=P[i+1],h=b-a,t=Math.max(0,Math.min(1,(x-a)/h)),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*u+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*v+(t3-t2)*h*m[i+1]}};
const CY=spl([0,-12],[1,-3],[2,3],[3.45,13],[4.6,7],[6,-5],[7.4,-9],[8.6,2],[9.6,9],[10.7,0],[12,-6]),CP=spl([0,23],[1,27],[2,25],[3.5,19],[4.5,25],[6,28],[7.5,38],[8.6,36],[9.7,25],[12,27]),CZ=spl([0,.46],[1,.72],[2,.66],[3,.44],[4.45,.53],[6,.46],[7.4,.365],[8.6,.375],[9.7,.43],[12,.4]),CT=spl([0,560],[1,690],[2,670],[3.2,625],[4.6,620],[6,600],[7.4,520],[8.6,530],[9.7,600],[12,580]);
const eo=x=>1-(1-x)**4,io=x=>x<.5?4*x**3:1-(-2*x+2)**3/2;
root.innerHTML='<div class=S0><div class=S1></div></div><div class=Sv></div><div class=Sw></div><div class=S0><div class=S1></div></div>';
const st=document.createElement('style');st.textContent=`.S0{position:absolute;left:50%;top:0;width:1080px;height:900px;transform-origin:0 0;perspective:2600px;perspective-origin:50% 40%}.S1,.S1 *{transform-style:preserve-3d}.S1{position:absolute;left:540px;top:640px;width:0;height:0}.S1>div{will-change:transform,opacity;position:absolute;left:0;top:0;transform-origin:0 0;backface-visibility:visible}.S1 img{display:block;max-width:none;width:100%;height:100%}.Sw{position:absolute;inset:0;pointer-events:none}.Sv{position:absolute;inset:0;pointer-events:none;background:radial-gradient(90% 75% at 50% 52%,transparent 40%,rgba(0,0,0,.6))}`;document.head.append(st);
const PP=root.querySelectorAll('.S0'),[W,W2]=root.querySelectorAll('.S1'),V=root.querySelector('.Sv'),Q=root.querySelector('.Sw'),U=20;
const add=(w,h,html='',css='')=>{const d=document.createElement('div');d.innerHTML=html;d.style.cssText=`width:${w}px;height:${h}px;`+css;d.w=w;d.h=h;W.append(d);return d};
const im=f=>`<img src="${B}${f}.webp" alt="" decoding="sync">`;
const DX=spl([.16,0],[.36,-520],[.52,-300],[.68,-430],[.94,0]),DY=spl([.16,0],[.34,30],[.52,-250],[.7,-170],[.94,0]),DZ=spl([.16,0],[.36,260],[.52,60],[.7,160],[.94,0]),DA=spl([.16,0],[.36,24],[.52,-6],[.7,12],[.94,0]),DB=spl([.16,0],[.36,-4],[.52,12],[.7,0],[.94,0]),DC=spl([.5,0],[.68,90],[.74,90],[.94,0]);
const show=(e,o)=>{o=o<.004?0:o;if(e.o!==o){e.o=o;e.style.opacity=o;e.style.visibility=o?'visible':'hidden'}};
const pose=(e,p,a,b,c,s,dz=0)=>{e.style.transform=`translate3d(${p[0].toFixed(2)}px,${p[1].toFixed(2)}px,${p[2].toFixed(2)}px) rotateY(${a.toFixed(3)}deg) rotateX(${b.toFixed(3)}deg) rotateZ(${c.toFixed(3)}deg) scale(${s.toFixed(4)}) translate3d(${-e.w/2}px,${-e.h/2}px,${dz}px)`};
const flat=(e,x,z,up=0,r=0,s=1)=>pose(e,[x,-up,z],0,90,r,s);
const soft=(w,h,o,r=40)=>add(w,h,`<div style="position:absolute;inset:${r}px;border-radius:${r/2}px;background:rgba(0,0,0,${o});box-shadow:0 0 ${r}px ${r*.55}px rgba(0,0,0,${o})"></div>`);
// комната
const sub=(p,css)=>{const d=document.createElement('div');d.style.cssText='position:absolute;transform-style:flat;'+css;p.style.transformStyle='flat';p.append(d);return d};
const wall=add(760,380),desk=add(520,260),wallN=sub(wall,'inset:0'),deskN=sub(desk,'inset:0'),glowW=sub(wall,'left:220px;top:185px;width:320px;height:190px;background:radial-gradient(50% 50% at 50% 50%,rgba(255,250,242,.5),rgba(255,248,236,.18) 50%,transparent)'),glow=sub(desk,'left:110px;top:12px;width:300px;height:170px;background:radial-gradient(50% 50% at 50% 42%,rgba(255,238,214,.95),rgba(255,232,204,.45) 38%,transparent)');
wall.style.background='radial-gradient(170px 170px at 46% 84%,#fff,#ececec 45%,#cfcfcf)';wallN.style.background='radial-gradient(150px 130px at 50% 80%,#7f7f82,#343436 45%,#0b0b0c)';
desk.style.background='radial-gradient(190px 110px at 48% 12%,#fff,#e9e9e9 70%,#dcdcdc)';deskN.style.background='radial-gradient(150px 90px at 50% 14%,#929295,#2d2d2f 60%,#0e0e0f)';
wall.style.transform='translate3d(-3800px,-3500px,-840px) scale(10)';
desk.style.transform='translate3d(-2600px,1px,-840px) rotateX(90deg) scale(10)';
// вещи
const Lw=36.9*U,q=Lw/1552,Fw=1180*q,Fh=780*q,Bh=475*q,Mw=61.4*U,Mh=Mw*563/963,Kw=33*U,Kh=Kw*536/1300,Pw=122*U,Ph=59*U,Sw=6.4*U,Sh=Sw*752/380,LW=50*U,LH=LW*117/550;
const sPad=soft(Pw+80,Ph+80,.34),pad=add(Pw,Ph,'','border-radius:22px;background:linear-gradient(160deg,#1c1c1d,#0d0d0e);box-shadow:inset 0 0 0 2px #2a2a2b');
const sM=soft(1000,320,.3,90),sL=soft(Lw*1.12,420,.42,60),sK=soft(Kw+90,Kh+90,.5),sS=soft(Sw+50,Sh+50,.55,24),sN=soft(760,560,.4,50);
const As=1.45,AX=150,post=add(274*As,570*As,im('post')),armu=add(274*As,570*As,im('armup')),cab=add(900,700,'<svg width=900 height=700 fill=none stroke="#0a0a0a" stroke-width=9 stroke-linecap=round><path pathLength=1 stroke-dasharray=1 d="M700 672C880 690 860 560 720 520S480 470 450 300"/><path stroke-width=6 pathLength=1 stroke-dasharray=1 d="M690 690C560 600 300 560 120 640S20 690 5 698"/><path stroke-width=6 pathLength=1 stroke-dasharray=1 d="M470 300C520 520 260 560 300 640S500 690 560 698"/></svg>'),cps=[...cab.querySelectorAll('path')];
const mon=add(Mw,Mh,im('mon')),lamp=add(LW,LH,im('lamp')),bar=add(LW*.965,18,'','border-radius:6px;background:#ffe9c9;box-shadow:0 0 26px 8px rgba(255,228,190,.6)');
const lb=add(Lw,Lw*337/1100,im('lbase')),lf=add(Fw,Fh,im('lfront')+`<img src="${B}oboi.webp" alt="" style="position:absolute;left:${20*q}px;top:${37*q}px;width:${1138*q}px;height:${642*q}px">`,'backface-visibility:hidden');
const lid=[...Array(6)].map((_,i)=>add(Fw,Fh,'',`border-radius:9px;background:${i==5?'#2b2b2c':'#131314'}`)),lk=add(Fw,Fh,im('ltop'),'backface-visibility:hidden');lk.firstChild.style.borderRadius='9px';
const home=new Map,go=(e,up)=>{const w=up?W2:W;if(e.parentNode!==w){if(up){const m=document.createComment('');e.replaceWith(m);home.set(e,m);w.append(e)}else home.get(e).replaceWith(e)}};
for(const e of[wall,desk])e.style.willChange='transform';
const nT=add(622,440,'','border-radius:12px;background:linear-gradient(135deg,#fafafa,#cbcbce)'),nF=add(610,30,'','border-radius:4px;background:linear-gradient(#c9c9cc,#77777a)');
const kb=add(Kw,Kh,'','transform-style:preserve-3d'),kq=Kw/1300,ka=(w,h,html,css)=>{const d=document.createElement('div');d.innerHTML=html;d.style.cssText=`position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform-origin:0 0;`+css;kb.append(d);return d};
for(let i=0;i<6;i++)ka(Kw-6,Kh-6,'',`border-radius:9px;background:${i<2?'#050505':'#141415'};transform:translate3d(3px,3px,${-43+i*7}px)`);
const kf=ka(Kw,Kh,im('kb'),''),KR=[[12,108,[[20,97],[168,246],[246,322],[322,398],[398,472],[505,584],[584,660],[660,738],[738,815],[849,928],[928,1006],[1006,1083],[1083,1162]]],[110,194,[20,94,168,244,320,396,472,548,626,702,780,858,934,1012,1165]],[194,272,[20,128,206,282,358,434,512,588,664,742,818,895,972,1048,1165]],[272,354,[20,148,226,302,378,455,530,607,684,760,838,916,992,1165]],[354,432,[20,188,264,340,416,492,568,644,722,798,876,948,1085]],[432,512,[20,110,200,290,738,832,922,1010]],[442,524,[1024,1106,1184,1262]],[362,440,[1100,1181]],[112,190,[1194,1276]],[190,270,[1194,1276]],[270,350,[1194,1276]],[350,430,[1194,1276]]];
const KT=[];for(const[a,b,x]of KR){const R2=Array.isArray(x[0])?x:x.slice(1).map((v,i)=>[x[i],v]);for(const[l,e]of R2)KT.push([l,a,e-l,b-a])}
const holes=ka(Kw,Kh,KT.map(([x,y,w,h])=>`<div style="position:absolute;left:${(x-1)*kq}px;top:${(y-1)*kq}px;width:${(w+2)*kq}px;height:${(h+2)*kq}px;background:#060606;box-shadow:inset 0 0 0 1px #1b1b1b"></div>`).join(''),'transform:translateZ(.6px)');
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const keys=KT.map(([x,y,w,h],i)=>{const e=ka(w*kq,h*kq,'',`transform-origin:50% 50%;border-radius:4px;background:url(${B}kb.webp) ${-x*kq}px ${-y*kq}px/${Kw}px ${Kh}px`),m=ka(34,31,im('sw'),'');e.X=x*kq;e.Y=y*kq;e.sw=m;e.cx=(x+w/2)*kq;e.cy=(y+h/2)*kq;e.i=i;return e});
let kOn=1;const kset=(f)=>{ // f(e) -> [x,y,z,rx,ry,rz,o, z переключателя, видимость переключателя] или null, когда собрана
 if(!f){if(kOn){kOn=0;holes.style.visibility='hidden';for(const e of keys){e.style.visibility='hidden';e.sw.style.visibility='hidden'}}return}kOn=1;holes.style.visibility='inherit';
 for(const e of keys){const[x,y,z,a,b,c,o,sz,so]=f(e);e.style.visibility=o>.01?'inherit':'hidden';e.style.opacity=o;e.style.transform=`translate3d(${(e.X+x).toFixed(1)}px,${(e.Y+y).toFixed(1)}px,${(z+1.2).toFixed(1)}px) rotateX(${a.toFixed(1)}deg) rotateY(${b.toFixed(1)}deg) rotateZ(${c.toFixed(1)}deg)`;
  e.sw.style.visibility=so>.01?'inherit':'hidden';if(so>.01){e.sw.style.opacity=so;e.sw.style.transform=`translate3d(${e.cx-17}px,${e.cy-15}px,${sz.toFixed(1)}px)`}}};
// рулон коврика и тетрадь
const roll=[...Array(12)].map((_,i)=>add(40,Ph,'',`background:${['#0c0c0d','#121213','#1a1a1b','#242425','#2d2d2f','#343436','#2b2b2d','#202021','#171718','#101011','#0c0c0d','#0a0a0b'][i]}`));
const nb=add(840,594,'<svg viewBox="0 0 840 594" width=840 height=594><path fill="#f7f7f5" d="M6 10Q210-4 420 14Q630-4 834 10V584Q630 572 420 588Q210 572 6 584Z"/><g stroke="#c9ced8" stroke-width=1.5>'+[...Array(15)].map((_,i)=>`<path d="M40 ${70+i*33}H390M450 ${70+i*33}H800"/>`).join('')+'</g><path stroke="#d0d0ce" stroke-width=3 d="M420 14V588"/><g stroke="#2a2a2c" stroke-width=3 fill=none stroke-linecap=round><path d="M48 62q12-22 22 0t22 0 22 0 22 0 22 0 22 0M48 95q10-18 20 0t20 0 20 0 20 0 20 0 20 0 20 0M48 128q12-20 22 0t22 0 22 0 22 0"/></g></svg>'),pen=add(300,15,'','border-radius:8px;background:linear-gradient(#3a3a3c,#0b0b0c);clip-path:polygon(0 50%,9% 0,100% 0,100% 100%,9% 100%)'),sB=soft(920,680,.4,40);
const sw=[...Array(9)].map(()=>add(150,139,im('sw')));
const ms=add(Sw,Sh,im('mouse'));
let k=1,cw=0;
const fit=()=>{const w=root.clientWidth,h=root.clientHeight;k=Math.min(w/1000,h/860);for(const P of PP)P.style.transform=`translate(${-540*k}px,${(h-900*k)/2}px) scale(${k})`};
let last,SC;const set=(T,time=0)=>{last=[T,time];
 const c=i=>T-i, on=(i,a,b)=>pr(c(i),a,b); // фаза шага i
 const gone=io(on(0,.3,.82)), back=T<1; // во вступлении стол уже собран, потом вещи улетают
 const night=mix(dim,1,T<1?1-io(on(0,.35,.8)):io(on(9,.34,.68))), lit=T<1?1-io(on(0,.25,.45)):io(on(9,.66,.86));
 const L=io(on(1,.72,1)), after=T>=4?1:0;
 // камера
 const yaw=CY(T),pit=CP(T),z=CZ(T),y0=CT(T);for(const w of[W,W2]){w.style.top=y0+'px';w.style.transform=`scale3d(${z},${z},${z}) rotateX(${-pit}deg) rotateY(${yaw}deg)`}
 show(wallN,night);show(deskN,night);show(V,night*.55);show(glow,lit*.42);show(glowW,lit*.2);
 const H=(x,y,d)=>{y+=745-y0;x/=z;y/=z;d/=z;const p=pit*R,a=-yaw*R,Y=y*Math.cos(p)-d*Math.sin(p),Z=y*Math.sin(p)+d*Math.cos(p);return[x*Math.cos(a)+Z*Math.sin(a),Y,-x*Math.sin(a)+Z*Math.cos(a)]};
 const lift=(i)=>back?-1500*io(cl((gone-i*.05)/(.7))):0;
 // общий ход вещи: прилетает к глазам, висит, садится на место
 const item=(i,o)=>{ // o: el,sin,sout,hx,hy,hs,ta,tb,tc,place:[x,y,z],b
  const u=c(i);let e=o.el;
  if(back){const l=lift(o.ord||0);return{p:[o.place[0],o.place[1]+l,o.place[2]],a:0,b:o.b,c:o.c||0,s:1,k:1,v:gone<1?1:0,g:1-cl(-l/260)}}
  if(u<=0)return{v:0,p:o.place,a:0,b:o.b,c:0,s:1,k:0,g:0};
  const ki=eo(pr(u,0,o.i||.2)),kp=io(pr(u,o.f||.66,o.t||.92));
  const sway=Math.sin(u*5+i)*(o.sw??9),h=H(o.hx||0,mix(o.hy+900,o.hy,ki),o.hz??620);
  const w=1-kp,hs=o.hs/z;if(o.from){const q=io(pr(u,0,o.i||.34)),F=o.from;return{p:o.place.map((v,j)=>mix(mix(F.p[j],h[j],q)+(j==1?-Math.sin(q*Math.PI)*120:0),v,kp)+(j==1?-Math.sin(kp*Math.PI)*(o.arc||70):0)),a:mix(mix(F.a,-yaw+sway*q,q),0,kp),b:mix(mix(F.b,pit,q),o.b,kp),c:0,s:mix(mix(F.s,hs,q),1,kp),k:kp,v:1,g:cl((kp-.8)*5)}}
  return{p:o.place.map((v,j)=>mix(h[j],v,kp)+(j==1?-Math.sin(kp*Math.PI)*(o.arc||70):0)),a:mix(-yaw+sway+(1-ki)*40,0,kp),b:mix(pit+(o.tb||0),o.b,kp),c:mix((o.tc||0)-(1-ki)*18,o.c||0,kp),s:mix(hs,1,kp),k:kp,v:1,g:cl((kp-.8)*5)}};
 const put=(e,r,dz)=>{pose(e,r.p,r.a,r.b,r.c,r.s,dz);show(e,r.v)};
 // ноутбук
 {// первый ноутбук не прилетает: он уже лежит закрытым на столе, подъезжает и открывается
  const hw=H(0,-90,620),op=T<1.3,hm=T<1.3?{p:hw,a:-yaw+Math.sin(c(1)*5+1)*6,b:pit,s:.9/z,k:0,v:1,g:0}:item(1,{el:lb,hx:0,hy:-90,hs:.9,place:[0,0,170],b:pit,sw:6,i:.001,ord:2});
  const f=op?1-io(pr(T,.36,1.22)):io(on(3,.02,.24)),out=io(on(11,.12,.5)),v=out<1?1:0,ls=mix(1,1.22,f),al=pit*R;
  const B0=hm.p.slice(),cy=mix(hm.a,-yaw,hm.k);
  const s=op?mix(hm.s,1.22,f):hm.s*ls,hh=Bh*s,ay0=cy*R;
  const up=[-Math.sin(ay0)*Math.sin(al)*hh*-1*-1,-Math.cos(al)*hh,-Math.sin(al)*Math.cos(ay0)*hh];
  const h0=[B0[0]+up[0],B0[1]+up[1],B0[2]+up[2]];
  const h1=[-out*2300,-40-Math.sin(out*Math.PI)*30,-470];
  const hp=h0.map((x,i)=>mix(x,h1[i],f)),an=mix(pit,-90,f),ay=mix(cy,0,f)+out*8;
  SC={p:[h0[0]+up[0]*Fh/2/Bh,h0[1]+up[1]*Fh/2/Bh,h0[2]+up[2]*Fh/2/Bh],a:cy,b:pit,s:1138*q*s/Mw};
  const bp=op?hp.map((v,i)=>v-up[i]):B0;lb.style.transform=`translate3d(${bp[0]}px,${bp[1]}px,${bp[2]}px) rotateY(${cy}deg) rotateX(${pit}deg) scale(${s}) translate(${-Lw/2}px,${-Bh}px)`;show(lb,v*(op?1-pr(f,.62,.9):1-pr(f,.25,.5)));
  const Tm=`translate3d(${hp[0]}px,${hp[1]}px,${hp[2]}px) rotateY(${ay}deg) rotateX(${an}deg) scale(${s})`;
  lf.style.transform=Tm+` translate(${-Fw/2}px,${-Fh}px)`;lk.style.transform=Tm+` rotateY(180deg) translate(${-Fw/2}px,${-Fh}px)`;show(lf,v*(f<.75?1:0));show(lk,v*(f>.05?1:0));
  lid.forEach((e,i)=>{e.style.transform=`translate3d(${hp[0]}px,${hp[1]+37-i*7}px,${hp[2]}px) rotateY(${ay}deg) rotateX(-90deg) scale(${s}) translate(${-Fw/2}px,${-Fh}px)`;show(e,v*(f>.9?1:0))});
  flat(sL,hp[0],mix(130,-470+Fh*s/2+10,f),5.4,0,1);show(sL,v*(op?pr(f,.7,1):hm.g)*(1-out*.3))}
 // новый ноутбук
 {const e=eo(on(11,.42,.8)),v=T>=11&&e>0?1:0,x=mix(2300,0,e);flat(nT,x,-250,32);show(nT,v);pose(nF,[x,-17,-30],0,0,0,1);show(nF,v);flat(sN,x,-244,5.4);show(sN,v*.9)}
 // монитор и кронштейн
 const my=-185-Mh/2;
 {const r=item(2,{el:mon,hy:-300,hs:.6,place:[0,my,-430],b:0,f:.58,t:.98,sw:10,ord:0,from:SC});if(!back&&T<3)r.v=pr(c(2),.0,.07);
  // кронштейн показывает, что умеет: влево, вверх, боком и обратно
  let mx=0,mY=0,mZ=0,ma=0,mb=0,mc=0;if(T>=3&&T<4){const u=c(3);mx=DX(u);mY=DY(u);mZ=DZ(u);ma=DA(u);mb=DB(u);mc=DC(u)}
  if(T>=3){r.p=[mx,my+mY,-430+mZ];r.a=ma;r.b=mb;r.c=mc}put(mon,r);flat(sM,mx,-450+mZ,5);show(sM,r.v*r.g*.8*(1-Math.min(.6,Math.abs(mY)/500)));
  const e=back?1:eo(on(3,.0,.2)),l=back?lift(0):0,py=(1-e)*900+l,un=back?0:(1-io(on(3,.08,.26)))*62,px0=AX-137*As,py0=-552*As+py,ex=px0+208*As,ey=py0+232*As,v=back?(gone<1?1:0):T>3?1:0;
  post.style.transform=`translate3d(${px0}px,${py0}px,-560px)`;show(post,v);
  armu.style.transform=`translate3d(${ex}px,${ey}px,-558px) rotateY(${(mZ*.16+Math.max(0,-mx)*.02).toFixed(2)}deg) rotateZ(${(-un-mY*-.085).toFixed(2)}deg) translate(${-208*As}px,${-232*As}px)`;show(armu,v);
  const cu=back?0:on(4,.35,.85)*(1-io(on(10,.25,.7)));cab.style.transform='translate3d(-470px,-695px,-452px)';cps.forEach((x,i)=>x.style.strokeDashoffset=1-(i?Math.min(cu,on(9,.4,.8)):cu));cab.firstChild.style.stroke=night>.5?'#3c3c3e':'#0a0a0a';show(cab,cu>0?1:0)}
 // клавиатура: на шаге 6 снова поднимается, в неё ставят тихие переключатели
 {const pl=[-560,-46,330];let r=item(5,{el:kb,hy:-290,hs:1.02,place:pl,b:90,sw:9,tb:-14,tc:-4,i:.3,ord:3});
  if(T>=6&&T<7){const g=io(on(6,0,.2))*(1-io(on(6,.84,1))),h=H(0,-420,560);r={...r,v:1,p:pl.map((v,i)=>mix(v,h[i],g)),a:mix(0,-yaw-10+20*c(6),g),b:mix(90,pit+34,g),c:0,s:mix(1,.95/z,g),g:1-cl(g*4)}}
  if(T>=7&&T<8){const g=Math.sin(Math.PI*pr(c(7),.04,.56));r.p=[pl[0],pl[1]-150*g,pl[2]];r.c=-5*g;r.g=1-.6*g}
  put(kb,r);flat(sK,pl[0]+4,pl[2]+8,5.6);show(sK,r.v*r.g);
  if(T>5&&T<6&&c(5)<.62){const u=c(5);kset(e=>{const d=e.cx/Kw*.16+rnd(e.i)*.06,k=eo(pr(u,.06+d,.36+d)),w=1-k,n=e.i;return[(rnd(n+9)-.5)*1900*w,(rnd(n+31)-.8)*1300*w,(260+rnd(n+57)*700)*w,(rnd(n+3)-.5)*420*w,(rnd(n+5)-.5)*420*w,(rnd(n+7)-.5)*260*w,pr(u,.02+d,.1+d),0,0]})}
  else if(T>=6&&T<7&&c(6)>.1&&c(6)<.94){const u=c(6);kset(e=>{const d=e.cx/Kw*.09+e.cy/Kh*.03,L=io(pr(u,.1+d,.3+d))*(1-io(pr(u,.6+d,.8+d))),s=io(pr(u,.36+d,.54+d));return[(e.cx-Kw/2)*.12*L,(e.cy-Kh/2)*.12*L-Kh*1.12*L,120*Math.sin(Math.PI*Math.min(1,L))+60*L,14*Math.sin(e.i+u*7)*L,12*Math.cos(e.i*2+u*6)*L,0,1,mix(190,8,s),pr(u,.34+d,.42+d)*(L>.02?1:0)]})}
  else kset(null);
  sw.forEach((e,i)=>{const a=eo(on(6,.08+i*.015,.28+i*.015)),b=io(on(6,.36+i*.012,.52+i*.012)),x=(i%5-2)*145+(i>4?72:0),y=i>4?-30:-160,h=H(mix(x,x*.62,b),mix(mix(700,y,a),-420+(i>4?40:-30),b),mix(720,570,b));const s=mix(1,.22,b)/z;pose(e,h,-yaw,pit,Math.sin(i*2+c(6)*6)*9*(1-b),s);show(e,T>6&&T<7&&a>0?1-pr(b,.85,1):0)})}
 // коврик и мышь
 const px=0,pz=135;{const u=back?1:io(on(7,.06,.6)),l=back?lift(1):0;flat(pad,px,pz,4-l*.5);pad.style.clipPath=u<1?`inset(0 ${100-u*100}% 0 0)`:'';show(pad,back?(gone<.98?1-pr(gone,.7,.98):0):u>0?1:0);flat(sPad,px+3,pz+6,1.3);show(sPad,back?1-cl(gone*3):pr(u,.8,1));
  const ro=u>0&&u<1&&!back,rr=14+62*(1-u),en=back?1:eo(on(7,0,.08));roll.forEach((e,i)=>{if(ro){const w=2*rr*Math.tan(Math.PI/12)+1,t=i*30-u*900;e.style.transform=`translate3d(${px-Pw/2+u*Pw}px,${-4-rr}px,${pz}px) rotateZ(${t}deg) translateY(${-rr}px) rotateX(90deg) scaleX(${w/40}) translate(-20px,${-Ph/2}px)`}show(e,ro?en*(1-pr(u,.94,1)):0)});
  const n=eo(on(7,.6,.86))*(1-io(on(8,.0,.26))),x=360+(1-n)*1900*(T<8?1:-0)+(T>=8?(1-n)*1900:0);flat(nb,x,360,7,-7);show(nb,!back&&n>.002?1:0);flat(sB,x+6,370,5.8,-7);show(sB,!back&&n>.002?.8:0);pose(pen,[x+190,-20,440],0,90,-34,1);show(pen,!back&&n>.002?1:0)}
 {const gl=T>=8&&T<9?1-io(on(8,.78,1)):0,mp=[400-gl*330+Math.sin(gl*Math.PI)*120,-46,330+Math.sin(gl*Math.PI*1.5)*150],r=item(8,{el:ms,hy:-290,hs:2.5,place:mp,b:90,c:8-gl*16,tc:14,sw:16,f:.52,t:.8,ord:4});put(ms,r);flat(sS,mp[0]+4,mp[2]+8,5.8,8-gl*16);show(sS,r.v*r.g)}
 // лампа
 {const r=item(9,{el:lamp,hy:-300,hs:.72,place:[0,my-Mh/2-LH/2+LH*.72,-431],b:0,f:.34,t:.64,sw:10,ord:1});put(lamp,r);pose(bar,[0,my-Mh/2-6,-424],0,0,0,1);show(bar,lit*(back&&gone>.01?0:1))}
 // завеса: пока вещь у глаз, остальной стол бледнеет, а сама вещь лежит слоем выше
 {const n=Math.floor(T),f={2:.58,5:.66,6:.86,8:.52,9:.34}[n],u=T-n,o=f&&u<f?io(pr(u,.02,.2))*(1-io(pr(u,f-.16,f))):0,up=i=>n==i&&u<f,g=mix(244,8,night).toFixed(0);
 Q.style.background=`rgba(${g},${g},${g},${(o*.86).toFixed(3)})`;
 go(mon,up(2));go(kb,up(5)||up(6));for(const e of sw)go(e,true);go(ms,up(8));go(lamp,up(9))}
 return night};
new ResizeObserver(()=>{fit()}).observe(root);fit();
// прокрутка -> ход сцены: быстрые места растянуты, долгие паузы сжаты, картинка меняется с одной скоростью.
// Таблица посчитана по разнице соседних кадров, 20 отрезков на шаг; поменял движение вещи, пересчитай.
const WP=[[9,16,22,29,35,41,45,49,52,54,57,61,65,71,76,81,85,90,94],[5,11,18,25,31,37,42,48,53,59,66,71,74,76,79,81,83,86,92],[7,11,15,18,22,26,30,35,41,48,55,61,66,70,73,76,80,85,92],[8,14,20,25,31,36,41,45,49,54,58,62,66,72,77,81,85,89,93],[4,8,11,15,19,23,27,31,36,42,49,55,62,69,74,80,85,90,95],[6,9,12,15,20,25,29,33,37,43,50,57,63,68,72,76,80,85,92],[8,13,17,20,23,27,31,38,42,45,48,52,57,65,71,77,81,87,92],[6,12,18,23,28,33,38,44,51,59,63,65,67,70,72,76,82,88,94],[4,6,8,10,12,15,22,29,36,42,48,55,60,63,66,71,78,86,93],[4,7,9,11,14,20,25,30,36,40,44,46,49,53,57,64,74,82,91],[6,10,16,21,25,30,35,40,45,50,55,59,64,70,75,80,85,90,95],[6,11,16,21,25,29,33,38,44,47,50,52,55,58,62,67,74,81,89]];
const warp=T=>{const n=Math.min(11,Math.floor(T)),u=(T-n)*20,i=Math.min(19,Math.floor(u)),P=j=>j<=0?0:j>=20?100:WP[n][j-1];return n+mix(P(i),P(i+1),cl(u-i))/100};
return{set,warp,fit,ready:Promise.all([...root.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))),el:root}}
