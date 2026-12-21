/* eslint-disable */
// @ts-nocheck — código do arquivo original, mantido como está para não mudar o desenho.
// Desenho 3D do galpão Q30 (three.js), copiado do arquivo projeto-galpao-tci2.html sem mudar as medidas.
// Só mudou a ligação com a página: a tela chama criarCena(div) e usa montar(S), vista(k), lona(on) e destruir().
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type Vista = "topo" | "frente" | "lateral" | "perspectiva";
export interface Fotos { topo?: string; frente?: string; lateral?: string; perspectiva?: string; dim: { W: number; L: number; H: number; Hc: number } }
export interface Cena3D { fotos(tamanhos: Partial<Record<Vista, [number, number]>>): Fotos | null; montar(S: unknown): string; limpar(): void; vista(k: "3d" | "fr" | "la" | "to"): void; lona(on: boolean): void; destruir(): void }

export function criarCena(el3: HTMLElement): Cena3D {
const fmt=n=>String(Math.round(n*100)/100).replace('.',',');const soma=a=>Math.round(a.reduce((s,v)=>s+v,0)*100)/100;


const rd=new THREE.WebGLRenderer({antialias:true});rd.setPixelRatio(Math.min(devicePixelRatio,2));rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;el3.appendChild(rd.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color(0xe9edf1);
const cam=new THREE.PerspectiveCamera(38,1,0.1,400),ctl=new OrbitControls(cam,rd.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*0.495;
sc.add(new THREE.HemisphereLight(0xffffff,0x8f8f8f,1.0));const d1=new THREE.DirectionalLight(0xffffff,0.75);d1.position.set(20,30,-15);sc.add(d1);const dd2=new THREE.DirectionalLight(0xffffff,0.45);dd2.position.set(-25,18,20);sc.add(dd2);
const chao=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0xb9bdb6,roughness:1,metalness:0}));chao.rotation.x=-Math.PI/2;chao.position.y=-0.002;sc.add(chao);
function tam(){const w=el3.clientWidth,h=el3.clientHeight;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}const ro=new ResizeObserver(tam);ro.observe(el3);tam();
let CLIP=[];
const M=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.5,metalness:0.2},o||{}));
const MAT={alu:M(0xdfe3e7,{metalness:0.75,roughness:0.22}),am:new THREE.MeshBasicMaterial({color:0xffcc00}),az:new THREE.MeshBasicMaterial({color:0x0a5fe8}),fu:new THREE.MeshBasicMaterial({color:0x1a1a1a}),
galv:M(0xaab1b6,{metalness:0.6,roughness:0.35}),aco:M(0x6d7277,{metalness:0.5,roughness:0.45}),ferr:M(0x7a3f1f,{metalness:0.2,roughness:0.8}),alg:M(0x7a4a26,{metalness:0.2,roughness:0.7}),
velho:M(0x8f9a8c,{metalness:0.35,roughness:0.6}),paraf:M(0x4b4b4b,{metalness:0.5,roughness:0.5}),
capaT:M(0xd4cfc2,{metalness:0,roughness:0.95}),escuro:M(0x3d3d3d,{metalness:0.5}),zip:M(0x8a8a8a,{metalness:0.3})};
const up=new THREE.Vector3(0,1,0),cg=new THREE.CylinderGeometry(1,1,1,12),bg=new THREE.BoxGeometry(1,1,1);
let G=null;
function cyl(a,b,r,m){const A=new THREE.Vector3(...a),d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();if(l<1e-5)return;const o=new THREE.Mesh(cg,MAT[m]||m);o.position.copy(A).addScaledVector(d,0.5);o.quaternion.setFromUnitVectors(up,d.normalize());o.scale.set(r,l,r);G.add(o);return o;}
function bx(x,y,z,w,h,d,m){const o=new THREE.Mesh(bg,MAT[m]||m);o.position.set(x,y,z);o.scale.set(Math.max(w,1e-4),Math.max(h,1e-4),Math.max(d,1e-4));G.add(o);return o;}
function furo(x,y,z,r,ax){const o=new THREE.Mesh(cg,MAT.fu);o.position.set(x,y,z);o.scale.set(r,0.004,r);if(ax==='x')o.rotation.z=Math.PI/2;else if(ax==='z')o.rotation.x=Math.PI/2;G.add(o);return o;}
function placa(x,y,z,sx,sy,sz,cor){const g=new THREE.Group();g.position.set(x,y,z);
const s=[sx,sy,sz],n=s.indexOf(Math.min(...s)),o2=[0,1,2].filter(i=>i!==n),lg=s[o2[0]]>=s[o2[1]]?o2[0]:o2[1],sh2=3-n-lg,r=Math.min(0.009,s[sh2]*0.3);
const w=s[lg]/2,h=s[sh2]/2,shp=new THREE.Shape();shp.moveTo(-w,-h);shp.lineTo(w,-h);shp.lineTo(w,h);shp.lineTo(-w,h);shp.lineTo(-w,-h);
[-1,1].forEach(a=>{const hp=new THREE.Path();hp.absarc(a*s[lg]*0.28,0,r,0,Math.PI*2,true);shp.holes.push(hp);});
const geo=new THREE.ExtrudeGeometry(shp,{depth:s[n],bevelEnabled:false,curveSegments:16});geo.translate(0,0,-s[n]/2);
const ax=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)],eX=ax[lg],eY=ax[sh2],eZ=new THREE.Vector3().crossVectors(eX,eY);
const m=new THREE.Mesh(geo,MAT[cor]);m.setRotationFromMatrix(new THREE.Matrix4().makeBasis(eX,eY,eZ));g.add(m);G.add(g);return g;}
function soft(w,h,d,r,mat){const g=new THREE.BoxGeometry(w,h,d,10,8,10),p=g.attributes.position,v=new THREE.Vector3(),hx=w/2-r,hy=h/2-r,hz=d/2-r;
for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const c=new THREE.Vector3(Math.max(-hx,Math.min(hx,v.x)),Math.max(-hy,Math.min(hy,v.y)),Math.max(-hz,Math.min(hz,v.z)));const dd=v.clone().sub(c);if(dd.length()>1e-6){dd.normalize().multiplyScalar(r);v.copy(c).add(dd);}p.setXYZ(i,v.x,v.y,v.z);}
g.computeVertexNormals();const o=new THREE.Mesh(g,mat);G.add(o);return o;}
const OCO=new THREE.MeshBasicMaterial({color:0x2a2d31});
function formaFlange(pw,ph,topo,R,r){const w=pw/2,h=ph/2,sh=new THREE.Shape();
if(topo){sh.moveTo(-w,-h);sh.lineTo(w,-h);sh.lineTo(w,h-R);sh.absarc(w,h,R,1.5*Math.PI,Math.PI,true);sh.lineTo(-w+R,h);sh.absarc(-w,h,R,0,-0.5*Math.PI,true);sh.lineTo(-w,-h);}
else{sh.moveTo(-w+R,-h);sh.lineTo(w-R,-h);sh.absarc(w,-h,R,Math.PI,0.5*Math.PI,true);sh.lineTo(w,h);sh.lineTo(-w,h);sh.lineTo(-w,-h+R);sh.absarc(-w,-h,R,0.5*Math.PI,0,true);}
[-1,1].forEach(a=>{const hp=new THREE.Path();hp.absarc(a*pw*0.28,0,r,0,Math.PI*2,true);sh.holes.push(hp);});return sh;}
function formaRet(pw,ph,R,r){const w=pw/2,h=ph/2,sh=new THREE.Shape();sh.moveTo(-w+R,-h);sh.lineTo(w-R,-h);sh.absarc(w-R,-h+R,R,-Math.PI/2,0,false);sh.lineTo(w,h-R);sh.absarc(w-R,h-R,R,0,Math.PI/2,false);
sh.lineTo(-w+R,h);sh.absarc(-w+R,h-R,R,Math.PI/2,Math.PI,false);sh.lineTo(-w,-h+R);sh.absarc(-w+R,-h+R,R,Math.PI,1.5*Math.PI,false);
[-1,1].forEach(a=>{const hp=new THREE.Path();hp.absarc(a*pw*0.28,0,r,0,Math.PI*2,true);sh.holes.push(hp);});return sh;}
function placaRet(P0,eU,eV,eN,pw,ph,e,cor){let U=eU.clone();if(new THREE.Vector3().crossVectors(U,eV).dot(eN)<0)U.negate();const geo=new THREE.ExtrudeGeometry(formaRet(pw,ph,0.012,Math.min(0.011,ph*0.12)),{depth:e,bevelEnabled:false,curveSegments:12});geo.translate(0,0,-e);
const m=new THREE.Mesh(geo,MAT[cor]);m.setRotationFromMatrix(new THREE.Matrix4().makeBasis(U,eV,eN));m.position.copy(P0);G.add(m);}
function laco(pts,z,rr,r){const cp=new THREE.CurvePath(),n=pts.length,P=pts.map(([x,y])=>new THREE.Vector3(x,y,z));
for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c2=P[(i+1)%n],d1=a.clone().sub(b).normalize(),d2=c2.clone().sub(b).normalize(),p1=b.clone().addScaledVector(d1,rr),p2=b.clone().addScaledVector(d2,rr);
if(i>0)cp.add(new THREE.LineCurve3(cp.curves.length?cp.getPoint(1):p1,p1));cp.add(new THREE.QuadraticBezierCurve3(p1,b,p2));}
const st=cp.getPoint(0),en=cp.getPoint(1);cp.add(new THREE.LineCurve3(en,st));
G.add(new THREE.Mesh(new THREE.TubeGeometry(cp,160,r,10,true),MAT.alu));}
function flangeFace(P0,eU,eV,eN,W,H,gap,rc,modo,cores){const c=0.03,e=0.012,ext=modo==='ext',ph=ext?Math.min(0.11,(H-2*c)/3):Math.min((H-2*c-gap)/2,0.13),pw=W-2*c,R=rc+0.004,r=Math.min(0.009,ph*0.2),cs=cores||['am','az'];
let U=eU.clone();if(new THREE.Vector3().crossVectors(U,eV).dot(eN)<0)U.negate();const rot=new THREE.Matrix4().makeBasis(U,eV,eN);
[[1,cs[0],true],[-1,cs[1],false]].forEach(([sg,cor,topo])=>{const geo=new THREE.ExtrudeGeometry(formaFlange(pw,ph,topo,R,r),{depth:e,bevelEnabled:false,curveSegments:16});geo.translate(0,0,-e);
const m=new THREE.Mesh(geo,MAT[cor]);m.setRotationFromMatrix(rot);m.position.copy(P0).addScaledVector(eV,sg*(ext?H/2-c-ph/2+0.012:gap/2+ph/2));G.add(m);});}
function placaRecorte(xe,d,yc,pw,ph,cor,topo,R){const e=0.012,w=pw/2,h=ph/2,sh=new THREE.Shape();
if(topo){sh.moveTo(-w,-h);sh.lineTo(w,-h);sh.lineTo(w,h-R);sh.absarc(w,h,R,1.5*Math.PI,Math.PI,true);sh.lineTo(-w+R,h);sh.absarc(-w,h,R,0,-0.5*Math.PI,true);sh.lineTo(-w,-h);}
else{sh.moveTo(-w+R,-h);sh.lineTo(w-R,-h);sh.absarc(w,-h,R,Math.PI,0.5*Math.PI,true);sh.lineTo(w,h);sh.lineTo(-w,h);sh.lineTo(-w,-h+R);sh.absarc(-w,-h,R,0.5*Math.PI,0,true);}
const r=Math.min(0.009,ph*0.2);[-1,1].forEach(a=>{const hp=new THREE.Path();hp.absarc(a*pw*0.28,0,r,0,Math.PI*2,true);sh.holes.push(hp);});
const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:e,bevelEnabled:false,curveSegments:16}),MAT[cor]);m.rotation.y=Math.PI/2;m.position.set(d>0?xe:xe-e,yc,0);G.add(m);}
function flangePar(xe,d,W,H,y0,rc,gap){const c=Math.min(0.03,W*0.1),g=gap??0.05,ph=Math.min((H-2*c-g)/2,0.13),pw=W-2*c,R=(rc||0.022)+0.004;
placaRecorte(xe,d,y0+H-c-ph/2,pw,ph,'am',true,R);placaRecorte(xe,d,y0+c+ph/2,pw,ph,'az',false,R);}
function trelica(L,W,H,step,rc,gap,fimV){const c=Math.min(0.03,W*0.1),ya=c,yb=H-c,za=-W/2+c,zb=W/2-c,xa=-L/2+0.05,xb=L/2-(fimV||0.05);
[[ya,za],[ya,zb],[yb,za],[yb,zb]].forEach(([y,z])=>{cyl([-L/2,y,z],[L/2,y,z],rc,'alu');[-1,1].forEach(s=>{const o=new THREE.Mesh(cg,OCO);o.position.set(s*(L/2-0.0015),y,z);o.scale.set(rc*0.78,0.004,rc*0.78);o.rotation.z=Math.PI/2;G.add(o);});});
if(L>0.305&&xb-xa>0.05){const n=Math.max(2,Math.round((xb-xa)/step)*2),st=(xb-xa)/n,rd2=rc*0.5;
for(let i=0;i<n;i++){const x1=xa+i*st,x2=x1+st,s=i%2;cyl([x1,yb,s?za:zb],[x2,yb,s?zb:za],rd2,'alu');cyl([x1,ya,s?za:zb],[x2,ya,s?zb:za],rd2,'alu');
cyl([x1,s?ya:yb,za],[x2,s?yb:ya,za],rd2,'alu');cyl([x1,s?ya:yb,zb],[x2,s?yb:ya,zb],rd2,'alu');}}
[[-L/2,1],[L/2,-1]].forEach(([xe,d])=>{flangePar(xe,d,W,H,0,rc,gap);const xr=xe+d*0.035;
[[ya,za,ya,zb],[yb,za,yb,zb],[ya,za,yb,za],[ya,zb,yb,zb]].forEach(([y1,z1,y2,z2])=>cyl([xr,y1,z1],[xr,y2,z2],rc*0.85,'alu'));});}
function placasFace(x,d,F,y0){const yc=y0+F/2;[[-F*0.22,'az'],[F*0.22,'am']].forEach(([o,c])=>placa(x+d*0.006,yc,o,0.006,F*0.8,F*0.3,c));}
function grauQ(x0,F,M2,N2,y0){const h=F/2-0.015,yc=y0+F/2,rc=0.02;
const A=[[x0,yc+h,-h],[x0,yc+h,h],[x0,yc-h,h],[x0,yc-h,-h]],B=[[x0+M2,yc+h,-h],[x0+M2,yc+h,h],[x0+N2,yc-h,h],[x0+N2,yc-h,-h]];
for(let i=0;i<4;i++){cyl(A[i],A[(i+1)%4],rc,'alu');cyl(B[i],B[(i+1)%4],rc,'alu');cyl(A[i],B[i],rc,'alu');}
placasFace(x0,-1,F,y0);const xm=(M2+N2)/2;
[[-F*0.22,'az'],[F*0.22,'am']].forEach(([o,c])=>{const m=placa(x0+xm+0.006,yc,o,0.006,F*0.8,F*0.3,c);m.rotation.z=-Math.atan2(M2-N2,2*h);});}
function sleeveCaixa(L,A,P,E,y0){const rp=0.025,xa=L/2-rp,za=P/2-rp,fb=Math.max(E,0.04),ft=0.03;
[[xa,za],[xa,-za],[-xa,za],[-xa,-za]].forEach(([x,z])=>{cyl([x,y0,z],[x,y0+A,z],rp,'alu');[y0+0.0015,y0+A-0.0015].forEach(y=>{const o=new THREE.Mesh(cg,OCO);o.position.set(x,y,z);o.scale.set(rp*0.78,0.004,rp*0.78);G.add(o);});});
[y0+fb/2,y0+A-fb/2].forEach(y=>{bx(0,y,za+0.002,2*xa,fb,ft,'alu');bx(0,y,-za-0.002,2*xa,fb,ft,'alu');bx(xa+0.002,y,0,ft,fb,2*za,'alu');bx(-xa-0.002,y,0,ft,fb,2*za,'alu');});
const ins=0.055,q=0.15,yc=y0+A/2,yi0=y0+fb,yi1=y0+A-fb;
const faces=[[1,0,'x'],[-1,0,'x'],[0,1,'z'],[0,-1,'z']];
faces.forEach(([sx,sz,ax])=>{const face=ax==='x'?xa:za,s=sx||sz,P2=(u,y,dn)=>ax==='x'?[s*(face-dn),y,u]:[u,y,s*(face-dn)];
[-q,q].forEach(u=>cyl(P2(u,yi0,ins),P2(u,yi1,ins),0.02,'alu'));[yc-q,yc+q].forEach(y=>cyl(P2(-q,y,ins),P2(q,y,ins),0.018,'alu'));
[-q,q].forEach(u=>{cyl(P2(u,yi0,ins),P2(u,yi0,0.003),0.016,'alu');cyl(P2(u,yi1,ins),P2(u,yi1,0.003),0.016,'alu');});
[[-0.06,'am'],[0.06,'az']].forEach(([u,c])=>{const pt=P2(u,yc,ins-0.022);if(ax==='x')placa(pt[0],pt[1],pt[2],0.012,0.27,0.1,c);else placa(pt[0],pt[1],pt[2],0.1,0.27,0.012,c);});});
const RO=new THREE.MeshStandardMaterial({color:0x1b1b1b,roughness:0.6});[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const ro=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.035,20),RO);ro.position.set(a*(xa-0.06),y0+A-fb-0.03,b*(za-0.06));ro.rotation.x=Math.PI/2;ro.rotation.z=Math.PI/4*a*b;G.add(ro);});}
function sleeveQ(L,E,y0){sleeveCaixa(L,L,L,E,y0);}
function cumeeira(p,peca){const C=p.C/100,F=p.F/100,t=(p.G??15)*Math.PI/180,gap=(p.Gp??5)/100,c=0.03,rc=0.024,V=(x,y,z)=>new THREE.Vector3(x,y,z);
const dx=F*Math.tan(t),Cb=C-2*dx,zf=F/2-c,yt=F-c,yb=c,xt=C/2-c,xb=Cb/2-c,rr=0.055;
const out=[[-xt,yt],[xt,yt],[xb,yb],[-xb,yb]];[zf,-zf].forEach(z=>laco(out,z,rr,rc));
[[xt-0.02,yt],[-xt+0.02,yt],[xb-0.01,yb],[-xb+0.01,yb]].forEach(([x,y])=>cyl([x,y,-zf],[x,y,zf],rc,'alu'));
const q=0.16,ph=Math.min((F-2*c-gap)/2+0.01,0.13),pw=0.28,ez=0.016;
[1,-1].forEach(sz=>{const zz=sz*zf;[-q,q].forEach(x=>{cyl([x,yb,zz],[x,yt,zz],rc*0.85,'alu');bx(x,F/2,zz+sz*0.012,0.05,F-2*c,0.012,'alu');});
cyl([-q,F/2,zz-sz*0.03],[q,F/2,zz-sz*0.03],rc*0.7,'alu');[-0.09,0.09].forEach(x=>cyl([x,yb,zz-sz*0.03],[x,yt,zz-sz*0.03],rc*0.6,'alu'));
const zf2=zz+sz*(rc+ez);[[1,'am'],[-1,'az']].forEach(([sg,cor])=>placaRet(V(0,F/2+sg*(gap/2+ph/2),zf2),V(1,0,0),V(0,1,0),V(0,0,sz),pw,ph,ez,cor));});
[1,-1].forEach(sd=>{const top=V(sd*(C/2),F,0),bot=V(sd*(Cb/2),0,0),eV=top.clone().sub(bot).normalize(),eN=V(sd*F,-(C/2-Cb/2),0).normalize(),mid=top.clone().add(bot).multiplyScalar(0.5),Le=top.distanceTo(bot);
flangeFace(mid,V(0,0,1),eV,eN,F,Le,gap,rc);});
if(peca){const h=p.P/100,sub=new THREE.Group();G.add(sub);const prev=G;G=sub;trelica(h,F,F,0.5,0.02,gap);G=prev;sub.rotation.y=-Math.PI/2;sub.position.set(0,0,F/2+rc+ez+h/2);}}
function garra(R,t,w){const g=new THREE.Group(),a0=-Math.PI/3,a1=Math.PI*4/3,sh=new THREE.Shape();sh.absarc(0,0,R+t,a0,a1,false);sh.absarc(0,0,R,a1,a0,true);
const ge=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false,curveSegments:24});ge.translate(0,0,-w/2);g.add(new THREE.Mesh(ge,MAT.alg));
[a0,a1].forEach(a=>{const b=new THREE.Mesh(bg,MAT.alg);const rr=R+t+0.009;b.position.set(rr*Math.cos(a)+0.004*Math.cos(a),rr*Math.sin(a),0);b.rotation.z=a;b.scale.set(0.02,t,w);g.add(b);});
const pl=new THREE.Mesh(bg,MAT.alg);pl.position.set(0,R+t+0.002,0);pl.scale.set(R*1.5,t*1.6,w);g.add(pl);
const yb=-(R+0.007),xb=R+0.03,rod=new THREE.Mesh(cg,MAT.paraf);rod.position.set(0,yb,0);rod.rotation.z=Math.PI/2;rod.scale.set(0.0055,2*xb,0.0055);g.add(rod);
const ol=new THREE.Mesh(new THREE.TorusGeometry(0.01,0.004,8,16),MAT.paraf);ol.position.set(-xb+0.004,yb+0.004,0);g.add(ol);
const hx=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,6),MAT.paraf);hx.position.set(xb-0.012,yb,0);hx.rotation.z=Math.PI/2;hx.scale.set(0.011,0.011,0.011);g.add(hx);
const ar=new THREE.Mesh(cg,MAT.galv);ar.position.set(xb-0.022,yb,0);ar.rotation.z=Math.PI/2;ar.scale.set(0.013,0.003,0.013);g.add(ar);return g;}
function algemaEm(x,y,z,R){R=R||0.025;const t=0.004,w=0.04,d=2*(R+t)+0.014,A=garra(R,t,w);A.rotation.y=Math.PI/2;A.position.set(x,y,z);G.add(A);
const B2=garra(R,t,w);B2.rotation.z=Math.PI;B2.position.set(x,y+d,z);G.add(B2);
cyl([x,y+R+t,z],[x,y+d-R-t,z],0.009,'paraf');const cab=new THREE.Mesh(cg,MAT.paraf);cab.position.set(x,y+d/2,z);cab.scale.set(0.013,0.006,0.013);G.add(cab);}
const B={
q30(p){trelica(p.C/100,p.F/100,p.F/100,p.V/100,0.022,(p.Gp??5)/100);},
sleeveGrau(p){const L=p.L/100,F=p.F/100;sleeveQ(L,p.E/100,0);grauQ(L/2,F,p.M/100,p.N/100,L/2-F/2);},
cumBH(p){cumeeira(p,false);},cumBH20(p){cumeeira(p,true);},
sapata(p){const L=p.L/100,A=p.A/100,r=A/2,e=L/2-r,b=0.12,bw=0.02,bh=A-0.012,gap=(p.Gp??5)/100,V=(x,y,z)=>new THREE.Vector3(x,y,z);
cyl([-L/2,r,e],[L/2,r,e],r,'galv');cyl([-L/2,r,-e],[L/2,r,-e],r,'galv');cyl([e,r,-e],[e,r,e],r,'galv');cyl([-e,r,-e],[-e,r,e],r,'galv');
[-1,1].forEach(s2=>[-1,1].forEach(z=>{const o=new THREE.Mesh(cg,OCO);o.position.set(s2*(L/2-0.0015),r,z*e);o.scale.set(r*0.75,0.004,r*0.75);o.rotation.z=Math.PI/2;G.add(o);}));
[-b,b].forEach(v=>{bx(v,bh/2,0,bw,bh,2*e,'galv');bx(0,bh/2,v,2*e,bh,bw,'galv');});
flangeFace(V(0,A,0),V(1,0,0),V(0,0,-1),V(0,1,0),0.30,0.30,gap,0.012);},
pau(p){const C=p.C/100,L=p.L/100,A=p.A/100,t=0.005,gin=Math.min(0.08,L*0.4),ab=(L-gin)/2,zv=gin/2,rt=Math.min(0.0125,A*0.18),X=u=>-C/2+u*C;
[-1,1].forEach(sz=>{bx(0,A/2,sz*(zv+t/2),C,A,t,'galv');
const sh=new THREE.Shape();sh.moveTo(-C/2,0);sh.lineTo(C/2,0);sh.lineTo(C/2,ab);sh.lineTo(-C/2,ab);sh.lineTo(-C/2,0);
[0.55,0.85].forEach(u=>{const hp=new THREE.Path();hp.absarc(X(u),ab*0.55,Math.min(0.008,ab*0.18),0,Math.PI*2,true);sh.holes.push(hp);});
const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:16}),MAT.galv);m.rotation.x=Math.PI/2;m.position.set(0,t,sz*zv);if(sz<0)m.scale.y=-1;G.add(m);
[0.55,0.85].forEach(u=>{const tr=new THREE.Mesh(new THREE.TorusGeometry(Math.min(0.011,ab*0.24),0.002,6,20),MAT.galv);tr.rotation.x=Math.PI/2;tr.position.set(X(u),t+0.001,sz*(zv+ab*0.55));G.add(tr);});});
[0.12,0.4,0.75].forEach(u=>cyl([X(u),A*0.5,-zv],[X(u),A*0.5,zv],rt,'galv'));},
balde(p){const L=p.L/100,Pp=p.P/100,A=p.A/100,V=(x,y,z)=>new THREE.Vector3(x,y,z),yc=A*0.55,zc=-Pp*0.05;
const mat=new THREE.MeshStandardMaterial({color:0x123f8c,roughness:0.55,metalness:0.05,side:THREE.DoubleSide,clipIntersection:true});
const o=soft(L,A,Pp,Math.min(0.045,L*0.15,Pp*0.15),mat);o.position.y=A/2;CLIP.push({mat,planes:[new THREE.Plane(V(0,0,-1),zc),new THREE.Plane(V(0,-1,0),yc)]});
const borda=new THREE.MeshStandardMaterial({color:0x0e3270,roughness:0.6});
const pega=new THREE.Mesh(new THREE.TorusGeometry(Math.min(0.06,L*0.2),0.012,10,24,Math.PI),borda);pega.position.set(-L*0.12,A-0.005,-Pp*0.3);G.add(pega);
const bico=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.022,0.035,20),borda);bico.position.set(L*0.3,A+0.012,-Pp*0.3);G.add(bico);
bx(0,yc*0.5,0,L-0.03,yc-0.02,Pp-0.03,'paraf');
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
const n=200,hg=new THREE.CylinderGeometry(0.011,0.011,0.008,6),sg=new THREE.CylinderGeometry(0.005,0.005,0.04,8),aco=M(0x6a6f74,{metalness:0.7,roughness:0.35});
const ih=new THREE.InstancedMesh(hg,aco,n),is=new THREE.InstancedMesh(sg,aco,n),dm=new THREE.Object3D(),q=new THREE.Quaternion(),e=new THREE.Euler(),off=new THREE.Vector3();
for(let k=0;k<n;k++){const x=(rnd()-0.5)*(L-0.05),z=(rnd()-0.5)*(Pp-0.05),y=yc-0.005+Math.pow(rnd(),2)*0.035;e.set(rnd()*Math.PI*2,rnd()*Math.PI*2,rnd()*Math.PI*2);q.setFromEuler(e);
dm.position.set(x,y,z);dm.quaternion.copy(q);dm.scale.set(1,1,1);dm.updateMatrix();ih.setMatrixAt(k,dm.matrix);off.set(0,-0.022,0).applyQuaternion(q);dm.position.set(x+off.x,y+off.y,z+off.z);dm.updateMatrix();is.setMatrixAt(k,dm.matrix);}
G.add(ih);G.add(is);},
aterr(p){const C=p.C/100,r=p.D/200,pt=Math.min((p.P??5)/100,C),fl=(p.F??30)/100,cu=M(0xc9773f,{metalness:0.85,roughness:0.28}),pr=M(0x161616,{metalness:0.2,roughness:0.6}),fio=M(0xb86a35,{metalness:0.7,roughness:0.35});
const a=new THREE.Mesh(cg,cu);a.position.set(-pt/2,r,0);a.rotation.z=Math.PI/2;a.scale.set(r,C-pt,r);G.add(a);
const b=new THREE.Mesh(cg,pr);b.position.set(C/2-pt/2,r,0);b.rotation.z=Math.PI/2;b.scale.set(r*1.01,pt,r*1.01);G.add(b);
const x0=C/2-0.02,pts=[new THREE.Vector3(x0,r*2+0.002,0),new THREE.Vector3(x0+0.05,r*2+0.02,0.02)];for(let i=1;i<=6;i++){const t=i/6;pts.push(new THREE.Vector3(x0+0.05+fl*0.75*t,r*2+0.02*(1-t)+0.003,0.02+Math.sin(t*Math.PI*1.5)*0.05));}
const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,Math.max(0.003,r*0.35),8,false),fio);G.add(tb);
const ab=new THREE.Mesh(new THREE.TorusGeometry(r*1.3,r*0.35,8,20),fio);ab.position.set(x0,r,0);ab.rotation.y=Math.PI/2;G.add(ab);},
bengala(p){const C=p.C/100,r=p.D/200,X=p.X/200;cyl([-C/2+0.008,X,0],[C/2-0.05,X,0],r,'ferr');const cn=new THREE.Mesh(new THREE.ConeGeometry(r,0.05,12),MAT.ferr);cn.rotation.z=-Math.PI/2;cn.position.set(C/2-0.025,X,0);G.add(cn);
const ds=new THREE.Mesh(new THREE.CylinderGeometry(X,X,0.008,32),MAT.ferr);ds.rotation.z=Math.PI/2;ds.position.set(-C/2+0.004,X,0);G.add(ds);for(let i=0;i<6;i++){const a=i*Math.PI/3;furo(-C/2-0.001,X+Math.cos(a)*X*0.7,Math.sin(a)*X*0.7,0.006,'x');}},
tuboAlg(p){const C=p.C/100,r=p.D/200,pt=Math.min((p.P??15)/100,C*0.5);cyl([-C/2+pt,r,0],[C/2,r,0],r,'velho');const cn=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.18,pt,24),MAT.velho);cn.position.set(-C/2+pt/2,r,0);cn.rotation.z=-Math.PI/2;G.add(cn);const tp=new THREE.Mesh(cg,MAT.fu);tp.position.set(C/2+0.001,r,0);tp.rotation.z=Math.PI/2;tp.scale.set(r*0.8,0.002,r*0.8);G.add(tp);algemaEm(C/2-(p.Ag??10)/100,r,0,r);},
algema(p){const R=p.D/200;algemaEm(0,R+0.004,0,R);},
cinta(p){const D=p.D/100,A=p.A/100,N=Math.max(1,Math.round(p.N||1)),R=D/2,ri=Math.min(0.02,R*0.3),mf=M(0xb8a78a,{metalness:0,roughness:0.95}),ml=M(0x9c8b6e,{metalness:0,roughness:1}),fita=M(0xf2f2ee,{metalness:0,roughness:0.9});
const sh=new THREE.Shape();sh.absarc(0,0,R,0,Math.PI*2,false);const h=new THREE.Path();h.absarc(0,0,ri,0,Math.PI*2,true);sh.holes.push(h);
const ge=new THREE.ExtrudeGeometry(sh,{depth:A*0.98,bevelEnabled:false,curveSegments:48});ge.rotateX(-Math.PI/2);
for(let i=0;i<N;i++){const y=i*A;const m=new THREE.Mesh(ge,mf);m.position.y=y;G.add(m);
const nv=Math.max(3,Math.round((R-ri)/0.012));for(let k=1;k<nv;k++){const rr=ri+(R-ri)*k/nv;const t=new THREE.Mesh(new THREE.TorusGeometry(rr,0.0012,4,48),ml);t.rotation.x=Math.PI/2;t.position.y=y+A*0.98+0.0005;G.add(t);}
const tp=new THREE.Mesh(bg,fita);tp.position.set(R*0.15,y+A*0.98+0.0015,0);tp.scale.set(R*1.75,0.002,Math.min(0.06,R*0.5));tp.rotation.y=-0.35;G.add(tp);
const ex=new THREE.Mesh(bg,mf);ex.position.set(-R-0.02,y+A/2,0);ex.scale.set(0.04,A*0.9,0.004);G.add(ex);
const gx=-R-0.04;const hk=new THREE.Mesh(new THREE.TorusGeometry(A*0.42,0.005,8,20,Math.PI*1.3),MAT.ferr);hk.position.set(gx-0.03,y+A/2,0);hk.rotation.set(Math.PI/2,0,Math.PI*0.35);G.add(hk);}}
};


function mesclar(gs){let n=0;gs.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;
gs.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count;});
const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));return r;}
function inverter(gm){const p=gm.attributes.position.array,n=gm.attributes.normal.array;for(let i=0;i<p.length;i+=9){for(let k=0;k<3;k++){let t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t;t=n[i+3+k];n[i+3+k]=n[i+6+k];n[i+6+k]=t;}}}
function modelo(fn){G=new THREE.Group();fn();G.updateMatrixWorld(true);const by=new Map();
G.traverse(o=>{if(!o.isMesh)return;let gm=o.geometry.clone();if(gm.index)gm=gm.toNonIndexed();Object.keys(gm.attributes).forEach(a=>{if(a!=='position'&&a!=='normal')gm.deleteAttribute(a);});
if(!gm.attributes.normal)gm.computeVertexNormals();gm.applyMatrix4(o.matrixWorld);if(o.matrixWorld.determinant()<0)inverter(gm);const m=o.material;if(!by.has(m))by.set(m,[]);by.get(m).push(gm);});
const out=[];by.forEach((gs,m)=>out.push([mesclar(gs),m]));G=null;return out;}
const CACHE={};function mod(k,fn){return CACHE[k]||(CACHE[k]=modelo(fn));}
/* torre Q30 centrada (eixo no meio da face) */
const torreQ=l=>mod('q'+l,()=>{const s=new THREE.Group();G.add(s);const pv=G;G=s;B.q30({C:l*100,F:30,V:50});G=pv;s.position.y=-0.15;});
let raiz=null,lona=null,lonaOn=true,DIM=null,ETQ=null;
function limpar3D(){if(raiz){sc.remove(raiz);raiz.traverse(o=>{if(o.isInstancedMesh)o.dispose&&o.dispose();});raiz=null;}lona=null;DIM=null;ETQ=null;}
function montar3D(S){limpar3D();const gv=S.larg===15?7:10;raiz=new THREE.Group();sc.add(raiz);
const lotes=new Map();const por=(k,m,mt)=>{if(!lotes.has(k))lotes.set(k,{m,a:[]});lotes.get(k).a.push(mt);};
const a15=15*Math.PI/180,ca=Math.cos(a15),sa=Math.sin(a15),Lh=soma(S.meia),Xs=0.45+Lh*ca+0.26,colL=soma(S.colComp),Hc=0.05+colL,yS=Hc-0.25;
const vaos=[];for(let i=0;i<S.nG;i++)vaos.push(gv);for(let i=0;i<S.nP;i++)vaos.push(5);
const zT=[0];vaos.forEach(v=>zT.push(zT[zT.length-1]+v+0.5));const Ltot=zT[zT.length-1];
const M4=(x,y,z,rx,ry,rz)=>{const m=new THREE.Matrix4();m.makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ'));m.setPosition(x,y,z);return m;};
const mSap=mod('sap',()=>B.sapata({L:75,A:5,Gp:5})),mPau=mod('pau',()=>B.pau({C:46,L:20,A:8})),mSl=mod('slg',()=>B.sleeveGrau({L:50,F:30,E:5,M:25,N:15}));
const mC20=mod('c20',()=>B.cumBH20({C:60,F:30,G:15,Gp:5,P:20})),mC=mod('c0',()=>B.cumBH({C:60,F:30,G:15,Gp:5}));
const yCum=yS+Lh*sa-0.15;
zT.forEach((z,ti)=>{[-1,1].forEach(sd=>{const x=sd*Xs;por('sap',mSap,M4(x,0,z));let y=0.05;S.colComp.forEach(p=>{por('q'+p,torreQ(p),M4(x,y+p/2,z,0,0,Math.PI/2));y+=p;});
por('pau',mPau,M4(x,Hc,z));por('slg',mSl,M4(x,Hc-0.5,z,0,sd<0?0:Math.PI,0));
let acc=0;const x0=x-sd*0.45;S.meia.forEach(p=>{const cx=x0-sd*(acc+p/2)*ca,cy=yS+(acc+p/2)*sa;por('q'+p,torreQ(p),M4(cx,cy,z,0,0,sd<0?a15:Math.PI-a15));acc+=p;});});
const ult=ti===zT.length-1;por(ult?'c0':'c20',ult?mC:mC20,M4(0,yCum,z,0,0,0));
if(!ult){const v=vaos[ti],za=z+0.25,comp=v===5&&S.nP&&ti>=S.nG?S.ligP:S.ligG;
[-1,1].forEach(sd=>{let acc=0;comp.forEach(p=>{por('q'+p,torreQ(p),M4(sd*Xs,yS,za+acc+p/2,0,-Math.PI/2,0));acc+=p;});});
let acc=0.39;comp.forEach(p=>{por('q'+p,torreQ(p),M4(0,yCum+0.15,z+acc+p/2,0,-Math.PI/2,0));acc+=p;});}});
lotes.forEach(({m,a},k)=>{const md=k.startsWith('q')?torreQ(parseFloat(k.slice(1))):m;md.forEach(([gm,mat])=>{const im=new THREE.InstancedMesh(gm,mat,a.length);a.forEach((mt,i)=>im.setMatrixAt(i,mt));raiz.add(im);});});
/* lona: duas águas por cima das tesouras, testeiras nas pontas */
const yE=yS+0.2,yR=yCum+0.42,xe=Xs+0.15,z0=-0.3,z1=Ltot+0.3,LONM=new THREE.MeshStandardMaterial({color:0xfbfbf8,roughness:0.85,metalness:0,side:THREE.DoubleSide,transparent:true,opacity:0.93});
const gl=new THREE.BufferGeometry(),pts=[];const quad=(a,b,c,d)=>pts.push(...a,...b,...c,...a,...c,...d);
[-1,1].forEach(sd=>{const n=12;for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,xx=t=>sd*xe*(1-t),yy=t=>yE+(yR-yE)*t-Math.sin(t*Math.PI)*0.08;quad([xx(t0),yy(t0),z0],[xx(t1),yy(t1),z0],[xx(t1),yy(t1),z1],[xx(t0),yy(t0),z1]);}});
[z0,z1].forEach(z=>{pts.push(-xe,yE,z,xe,yE,z,0,yR,z);});
gl.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));gl.computeVertexNormals();lona=new THREE.Mesh(gl,LONM);lona.visible=lonaOn;raiz.add(lona);
DIM={W:2*Xs,L:Ltot,H:yR,Hc};try{ETQ=gerarEtq(S,{Xs,Hc,yS,yCum,zT,vaos,ca,sa,Ltot,colL});}catch(e){console.error(e);ETQ=null;}const medida='Eixo das colunas: '+fmt(Math.round(2*Xs*100)/100)+' m x '+fmt(Ltot)+' m - cumeeira a '+fmt(Math.round(yR*10)/10)+' m';vista('3d');return medida;}
const VW=d=>({'3d':[[d.W*1.1+d.L*0.35,d.H*1.6+d.L*0.25,-d.L*0.45],[0,d.H*0.45,d.L/2]],fr:[[0,d.H*0.6,-Math.max(d.W,d.L)*0.9-6],[0,d.H*0.5,d.L/2]],la:[[Math.max(d.W,d.L)*1.0+6,d.H*0.6,d.L/2],[0,d.H*0.5,d.L/2]],to:[[0.01,Math.max(d.W,d.L)*1.5+8,d.L/2],[0,0,d.L/2]]});
function vista(k){if(!DIM)return;const[p,t]=VW(DIM)[k];cam.position.set(...p);ctl.target.set(...t);ctl.update();}
cam.position.set(20,12,-20);ctl.target.set(0,2,10);ctl.update();
let raf=0;(function loop(){raf=requestAnimationFrame(loop);ctl.update();rd.render(sc,cam);})();


/* Etiquetas das vistas impressas: o que apontar em cada vista (pontos do 3D) e as cotas. Tesouras numeradas a partir da frente. */
function gerarEtq(S,g){const{Xs,Hc,yS,yCum,zT,vaos,ca,sa,Ltot,colL}=g,f=fmt,E={frente:{modo:"lados",rot:[],cot:[]},lateral:{modo:"linhas",rot:[],cot:[]},topo:{modo:"linhas",rot:[],cot:[]}};
const fr=E.frente,la=E.lateral,to=E.topo,z1=zT.length>1?zT[1]:0,za=0.25;
let y=0.05;S.colComp.forEach(p=>{fr.rot.push({p:[-Xs,y+p/2,0],t:"Coluna Q30 "+f(p)+" m"});y+=p;});
fr.rot.push({p:[-Xs,0.04,0],t:"Sapata + fincos"});fr.rot.push({p:[-Xs,Hc-0.5,0],t:"Sleeve + grau"});fr.rot.push({p:[-Xs,Hc+0.05,0],t:"Pau de carga"});
let acc=0;S.meia.forEach(p=>{fr.rot.push({p:[(Xs-0.45)-(acc+p/2)*ca,yS+(acc+p/2)*sa,0],t:"Meia tesoura "+f(p)+" m"});acc+=p;});
fr.rot.push({p:[0.25,yCum,0],t:"Cumeeira BH"});
fr.cot.push({a:[Xs,0,0],b:[-Xs,0,0],t:"Eixo das colunas "+f(2*Xs)+" m",off:[0,0.075]});
fr.cot.push({a:[-Xs+1.1,0,0],b:[-Xs+1.1,Hc,0],t:"Coluna "+f(colL)+" m",off:[0,0]});
fr.cot.push({a:[0,0,0],b:[0,yCum+0.15,0],t:"Altura da cumeeira "+f(Math.round((yCum+0.15)*10)/10)+" m",off:[0,0]});
zT.forEach((z,i)=>{la.rot.push({p:[-Xs,yS+0.15,z],t:"T"+(i+1),num:1,lin:0});to.rot.push({p:[Xs,yS,z],t:"T"+(i+1),num:1,lin:0});});
if(zT.length>1){const lg=S.nG?S.ligG:S.ligP;let a2=0;lg.forEach(p=>{la.rot.push({p:[-Xs,yS,za+a2+p/2],t:"Ligação "+f(p)+" m",lin:1});to.rot.push({p:[-Xs,yS,za+a2+p/2],t:"Ligação lateral "+f(p)+" m",lin:1});a2+=p;});
let a3=0.39;lg.forEach(p=>{if(a3===0.39)to.rot.push({p:[0,yCum+0.15,a3+p/2],t:"Ligação da cumeeira",lin:1});a3+=p;});
la.rot.push({p:[-Xs,Hc*0.45,zT[zT.length-1]],t:"Coluna "+f(colL)+" m",lin:1});}
for(let i=0;i<vaos.length;i++){la.cot.push({a:[-Xs,0,zT[i]],b:[-Xs,0,zT[i+1]],t:"Vão "+f(vaos[i])+" m",off:[0,0.045]});to.cot.push({a:[-Xs,0,zT[i]],b:[-Xs,0,zT[i+1]],t:"Vão "+f(vaos[i])+" m",off:[0,0.05]});}
la.cot.push({a:[-Xs,0,0],b:[-Xs,0,Ltot],t:"Comprimento total "+f(Ltot)+" m",off:[0,0.11]});
to.cot.push({a:[-Xs,0,-0.7],b:[Xs,0,-0.7],t:"Eixo "+f(2*Xs)+" m",off:[-0.012,0]});
return E;}
/* Desenha as etiquetas por cima da foto: pontos amarelos nas peças, linha até a caixa azul, cotas com setas. */
function etiquetar(cv,c,E){const W=cv.width,H=cv.height,x=cv.getContext("2d"),fs=Math.round(Math.min(H*0.036,W*0.024)),pad=fs*0.4,bh=fs+pad*2,AZ="#20365F",AM="#F5B800";
const pr=p=>{const v=new THREE.Vector3(...p).project(c);return[(v.x+1)/2*W,(1-v.y)/2*H];};
x.font="600 "+fs+"px 'Segoe UI',Arial,sans-serif";x.textBaseline="middle";x.lineJoin="round";
const caixa=(cx,cy,t,num)=>{const w=x.measureText(t).width+pad*2;x.fillStyle=num?AM:AZ;x.strokeStyle=num?AZ:"#fff";x.lineWidth=fs*0.1;x.beginPath();x.roundRect(cx-w/2,cy-bh/2,w,bh,fs*0.3);x.fill();x.stroke();x.fillStyle=num?AZ:"#fff";x.textAlign="center";x.fillText(t,cx,cy+fs*0.04);return w;};
const ponto=([px,py])=>{x.fillStyle=AM;x.strokeStyle=AZ;x.lineWidth=fs*0.12;x.beginPath();x.arc(px,py,fs*0.28,0,7);x.fill();x.stroke();};
const linha=(a,b)=>{x.strokeStyle=AZ;x.lineWidth=fs*0.1;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();};
/* cotas */
E.cot.forEach(k=>{let a=pr(k.a),b=pr(k.b);const o=[k.off[0]*W,k.off[1]*H];const A=[a[0]+o[0],a[1]+o[1]],B=[b[0]+o[0],b[1]+o[1]];
x.strokeStyle="#B42318";x.lineWidth=fs*0.08;x.setLineDash([fs*0.3,fs*0.25]);if(o[0]||o[1]){x.beginPath();x.moveTo(...a);x.lineTo(...A);x.moveTo(...b);x.lineTo(...B);x.stroke();}x.setLineDash([]);
x.lineWidth=fs*0.11;x.beginPath();x.moveTo(...A);x.lineTo(...B);x.stroke();const ang=Math.atan2(B[1]-A[1],B[0]-A[0]),s=fs*0.5;
[[A,ang],[B,ang+Math.PI]].forEach(([P,g])=>{x.fillStyle="#B42318";x.beginPath();x.moveTo(...P);x.lineTo(P[0]+s*Math.cos(g+0.4),P[1]+s*Math.sin(g+0.4));x.lineTo(P[0]+s*Math.cos(g-0.4),P[1]+s*Math.sin(g-0.4));x.fill();});
const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,vert=Math.abs(B[1]-A[1])>Math.abs(B[0]-A[0]);x.save();x.translate(mx,my);if(vert)x.rotate(-Math.PI/2);
const w=x.measureText(k.t).width+pad*2;x.fillStyle="#fff";x.strokeStyle="#B42318";x.lineWidth=fs*0.07;x.beginPath();x.roundRect(-w/2,-bh/2,w,bh,fs*0.25);x.fill();x.stroke();x.fillStyle="#B42318";x.textAlign="center";x.fillText(k.t,0,fs*0.04);x.restore();});
/* etiquetas */
const it=E.rot.map(r=>({...r,a:pr(r.p),w:x.measureText(r.t).width+pad*2}));
if(E.modo==="lados"){const xs=it.map(r=>r.a[0]),mn=Math.min(...xs),mxx=Math.max(...xs),meio=(mn+mxx)/2,gap=W*0.035;
[it.filter(r=>r.a[0]<meio),it.filter(r=>r.a[0]>=meio)].forEach((g,lado)=>{g.sort((p,q)=>p.a[1]-q.a[1]);let yy=-1e9;g.forEach(r=>{r.y=Math.max(r.a[1],yy+bh*1.3);yy=r.y;});
const sob=g.length?g[g.length-1].y+bh-H:0;if(sob>0)g.forEach(r=>r.y-=sob);
g.forEach(r=>{const cx=lado?Math.min(W-r.w/2-4,mxx+gap+r.w/2):Math.max(r.w/2+4,mn-gap-r.w/2),ex=lado?cx-r.w/2:cx+r.w/2;linha(r.a,[ex,r.y]);ponto(r.a);caixa(cx,r.y,r.t,r.num);});});}
else{[0,1].forEach(lin=>{const g=it.filter(r=>(r.lin||0)===lin).sort((p,q)=>p.a[0]-q.a[0]);const cy=lin?H-bh*0.9:bh*0.9;let xx=-1e9;
g.forEach(r=>{r.x=Math.max(r.a[0],xx+r.w/2+fs*0.5);xx=r.x+r.w/2;});const sob=g.length?g[g.length-1].x+g[g.length-1].w/2-W+4:0;if(sob>0)g.forEach(r=>r.x-=sob);
g.forEach(r=>{linha(r.a,[r.x,cy+(lin?-bh/2:bh/2)]);ponto(r.a);caixa(r.x,cy,r.t,r.num);});});}}
/* Fotos para impressão: vistas em projeção ortogonal (sem perspectiva), sem lona, iguais ao 3D da tela, com etiquetas e cotas. */
function fotos(tam2){if(!raiz||!DIM)return null;const d=DIM,bg=sc.background,lv=lona?lona.visible:false,cv=chao.visible,pr=rd.getPixelRatio(),out={};
const alM=MAT.alu.metalness,ex=rd.toneMappingExposure;MAT.alu.metalness=0.6;rd.toneMappingExposure=ex*0.62;if(lona)lona.visible=false;rd.setPixelRatio(2);
const tirar=(k,c)=>{const[w,h]=tam2[k];rd.setSize(w,h,false);c.updateProjectionMatrix();rd.render(sc,c);const e=ETQ&&ETQ[k];if(!e){out[k]=rd.domElement.toDataURL("image/png");return;}
const t=document.createElement("canvas");t.width=rd.domElement.width;t.height=rd.domElement.height;const g=t.getContext("2d");g.drawImage(rd.domElement,0,0);try{etiquetar(t,c,e);}catch(er){console.error(er);}out[k]=t.toDataURL("image/png");};
const orto=(k,larg,alt,pos,alvo,up,mx,my)=>{const[w,h]=tam2[k],asp=w/h;let hw=larg/2*mx,hh=alt/2*my;if(hw/hh<asp)hw=hh*asp;else hh=hw/asp;
const c=new THREE.OrthographicCamera(-hw,hw,hh,-hh,0.1,1000);c.up.set(...up);c.position.set(...pos);c.lookAt(...alvo);tirar(k,c);};
const xe=d.W/2+0.6,L=d.L+0.8,H=d.H+0.4;
try{
if(tam2.topo)orto("topo",L,2*xe,[0,d.H+80,d.L/2],[0,0,d.L/2],[1,0,0],1.08,1.6);
if(tam2.frente)orto("frente",2*xe,H,[0,H/2-0.35,-150],[0,H/2-0.35,d.L/2],[0,1,0],1.9,1.3);
if(tam2.lateral)orto("lateral",L,H,[-150,H/2-0.2,d.L/2],[0,H/2-0.2,d.L/2],[0,1,0],1.06,1.75);
}finally{MAT.alu.metalness=alM;rd.toneMappingExposure=ex;sc.background=bg;chao.visible=cv;if(lona)lona.visible=lv;rd.setPixelRatio(pr);tam();rd.render(sc,cam);}
return{...out,dim:{W:d.W,L:d.L,H:d.H,Hc:d.Hc}};}
return{fotos,montar:montar3D,limpar:limpar3D,vista,lona(on){lonaOn=on;if(lona)lona.visible=on;},destruir(){cancelAnimationFrame(raf);ro.disconnect();limpar3D();ctl.dispose();rd.dispose();rd.domElement.remove();}};

}
