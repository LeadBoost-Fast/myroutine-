// Сцена «Сетап» для телефона: те же движения, что в scene.js, но готовыми кадрами на одном холсте.
// Живая 3D-сцена держит в памяти сотни слоёв, айфон из-за неё закрывал страницу. Кадры: kadry/00.bin … 11.bin, по 30 на шаг.
function Frames(root,B=''){
const N=30,S=12,K=960/1200,cv=document.createElement('canvas'),x=cv.getContext('2d',{alpha:false}),P=[],wait=[];cv.style.cssText='display:block;width:100%;height:100%';root.append(cv);
let want=0,shown=-1,busy=0,cur=null;
const unpack=b=>{const v=new DataView(b),n=v.getUint32(0,true),R=[];let o=4+n*4;for(let i=0;i<n;i++){const l=v.getUint32(4+i*4,true);R.push(new Blob([new Uint8Array(b,o,l)],{type:'image/webp'}));o+=l}return R};
const load=s=>wait[s]||(wait[s]=fetch(B+'kadry/'+String(s).padStart(2,'0')+'.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{P[s]=unpack(b);kick()}).catch(()=>{wait[s]=null}));
const at=f=>{const s=Math.min(S-1,Math.floor(f/N));return P[s]&&P[s][f-s*N]};
// пока нужный кадр едет по сети, показываем ближайший загруженный
const near=f=>{for(let d=0;d<=S*N;d++){if(f-d>=0&&at(f-d))return f-d;if(f+d<=S*N&&at(f+d))return f+d}return -1};
const open=b=>self.createImageBitmap?createImageBitmap(b):new Promise((ok,no)=>{const i=new Image,u=URL.createObjectURL(b);i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=no;i.src=u});
const paint=()=>{if(!cur)return;const w=cv.width,h=cv.height,k=Math.max(Math.min(w/1000,h/860),w/1200,h/1060)/K;x.imageSmoothingQuality='high';x.drawImage(cur,(w-cur.width*k)/2,(h-cur.height*k)/2,cur.width*k,cur.height*k)};
// в работе всегда один кадр, прежний сразу освобождается
const kick=()=>{if(busy)return;const f=near(want);if(f<0||f===shown)return;busy=1;open(at(f)).then(b=>{const o=cur;cur=b;shown=f;paint();if(o&&o.close)o.close()}).catch(()=>{shown=f}).then(()=>{busy=0;kick()})};
const fit=()=>{const d=Math.min(2.5,devicePixelRatio||1),w=Math.round(root.clientWidth*d),h=Math.round(root.clientHeight*d);if(w&&h&&(cv.width!==w||cv.height!==h)){cv.width=w;cv.height=h;paint()}};
new ResizeObserver(fit).observe(root);fit();
let rest=0;const set=T=>{want=Math.max(0,Math.min(S*N,Math.round(T*N)));const s=Math.min(S-1,Math.floor(want/N));load(s);if(s<S-1)load(s+1);kick()};
const all=async()=>{if(rest)return;rest=1;for(let s=0;s<S;s++)await load(s)};
set(0);
return{set,warp:T=>T,fit,ready:load(0).then(()=>{all()}),el:root}}
