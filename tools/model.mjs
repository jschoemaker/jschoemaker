// 3D cat (signed distance field) -> brightness + depth grid
const len=(x,y,z)=>Math.sqrt(x*x+y*y+z*z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const ell=(x,y,z,a,b,c)=>{const k=len(x/a,y/b,z/c),g=len(x/a/a,y/b/b,z/c/c);return g<1e-6?-Math.min(a,b,c):k*(k-1)/g};
const cap=(x,y,z,A,B,r1,r2)=>{const bx=B[0]-A[0],by=B[1]-A[1],bz=B[2]-A[2],px=x-A[0],py=y-A[1],pz=z-A[2],h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return len(px-bx*h,py-by*h,pz-bz*h)-mix(r1,r2,h)};
const sm=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k,0,1);return mix(b,a,h)-k*h*(1-h)};
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=ss(0,1,x-i),v=ss(0,1,y-j),w=ss(0,1,z-k);const f=(a,b,c)=>hash(i+a,j+b,k+c);return mix(mix(mix(f(0,0,0),f(1,0,0),u),mix(f(0,1,0),f(1,1,0),u),v),mix(mix(f(0,0,1),f(1,0,1),u),mix(f(0,1,1),f(1,1,1),u),v),w)};
export function render({W=300,H=300,fat=0,yaw=.62,headYaw=.12,tilt=.07,nap=false}={}){
 if(nap){yaw=1.02;headYaw=.30;tilt=-.16;}
 const cb=Math.cos(yaw),sb=Math.sin(yaw),ch=Math.cos(headYaw),sh=Math.sin(headYaw),ct=Math.cos(tilt),st=Math.sin(tilt);
 const toB=(x,z)=>[x*cb-z*sb,x*sb+z*cb];const hb=nap?[0,.50+fat*.05,.98+fat*.16]:[0,1.80,.42],Hc=[hb[0]*cb+hb[2]*sb,hb[1],-hb[0]*sb+hb[2]*cb];
 const hq=(x,y,z)=>{x-=Hc[0];y-=Hc[1];z-=Hc[2];const a=x*ch-z*sh,c=x*sh+z*ch;return[a*ct+y*st,-a*st+y*ct,c]};
 const T=[[0,.2,-.75-fat*.5],[.62+fat*.5,.13,-.62-fat*.2],[1.02+fat*.55,.11,-.02],[.92+fat*.5,.1,.5],[.55+fat*.4,.1,.9+fat*.2]];
 const F=fat;
 const headD=(a,b,c)=>{let d=ell(a,b,c,.375,.325,.34);const m=Math.abs(a);
  d=sm(d,ell(m-.17,b+.10,c-.10,.19,.16,.2),.08);d=sm(d,ell(m-.062,b+.125,c-.315,.088,.072,.085),.035);d=sm(d,ell(a,b+.02,c-.27,.072,.13,.11),.07);d=sm(d,ell(a,b+.21,c-.25,.075,.05,.07),.05);
  // ears: thin rounded triangles
  let e=cap(m,b,c*1.7,[.2,.17,.02],[.305,.50,-.03],.150,.012);e=Math.max(e,-(cap(m,b,c*1.7,[.215,.2,.2],[.30,.44,.10],.095,.008)));d=sm(d,e*.75,.045);
  if(nap)return d;
  d=-sm(-d,ell(m-.150,b-.035,c-.335,.082,.062,.05),.03);d=Math.min(d,len(m-.143,b-.032,c-.235)-.092);return d;};
 const N_=[[.1,.16,-1.0-F*.3],[.62+F*.45,.12,-.75-F*.2],[.86+F*.55,.10,-.1],[.74+F*.5,.095,.5],[.42+F*.2,.09,.95+F*.1]];
 const D=(x,y,z)=>{const[a,c]=toB(x,z),m=Math.abs(a);
  if(nap){let d=ell(a,y-.52-F*.10,c+.28,.52+F*.36,.54+F*.16,.74+F*.26);d=sm(d,ell(a,y-.48,c-.30,.42+F*.22,.46+F*.06,.46+F*.12),.2);d=sm(d,ell(m-.36-F*.28,y-.34,c+.40,.28+F*.12,.36+F*.06,.44+F*.1),.10);
   d=sm(d,cap(a,y,c,[0,.50,.45],[0,.50,.85],.33,.26),.12);d=sm(d,cap(m,y,c,[.24+F*.06,.10,.7],[.19+F*.05,.085,1.28+F*.14],.12,.095),.05);
   let t=9;for(let i=0;i<4;i++)t=sm(t,cap(a,y,c,N_[i],N_[i+1],.11-i*.006,.104-i*.006),.03);d=sm(d,t,.03);return sm(d,headD(...hq(x,y,z)),.08);}
  let d=ell(a,y-.74,c+.24,.50+F*.42,.66+F*.1,.56+F*.35);d=sm(d,ell(a,y-1.08,c-.20,.37+F*.2,.52,.35+F*.18),.22);d=sm(d,ell(m-.40-F*.34,y-.40,c-.02,.25+F*.12,.40+F*.05,.46+F*.1),.10);
  if(F>.05)d=sm(d,ell(a,y-.55,c-.25,.42+F*.45,.45,.30+F*.34),.2);
  d=sm(d,cap(a,y,c,[0,1.3,.24],[0,1.68,.36],.29+F*.08,.25),.14);
  d=sm(d,cap(m,y,c,[.17+F*.05,.95,.42+F*.1],[.165+F*.05,.10,.60+F*.3],.145,.088),.07);d=sm(d,ell(m-.165-F*.05,y-.075,c-.68-F*.3,.115,.078,.17),.04);d=sm(d,ell(m-.46-F*.34,y-.07,c-.46-F*.1,.115,.075,.23),.05);
  let t=9;for(let i=0;i<4;i++)t=sm(t,cap(a,y,c,T[i],T[i+1],.105-i*.006,.099-i*.006),.03);d=sm(d,t,.04);
  const q=hq(x,y,z);d=sm(d,headD(...q),.09);return d;};
 const sc=2.75/H,x0=-W/2*sc+.12,yT=2.52,pit=.10,cp=Math.cos(pit),sp=Math.sin(pit);
 const L=new Float32Array(W*H).fill(-1),Z=new Float32Array(W*H).fill(0),I=new Uint8Array(W*H);
 const nrm=(x,y,z,e=.006)=>{const a=D(x+e,y,z)-D(x-e,y,z),b=D(x,y+e,z)-D(x,y-e,z),c=D(x,y,z+e)-D(x,y,z-e),l=len(a,b,c)||1;return[a/l,b/l,c/l]};
 const kl=[-.62,.62,.48],kn=len(...kl);kl.forEach((v,i)=>kl[i]=v/kn);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=x0+i*sc,v=yT-1.26-j*sc;let ox=u,oy=1.26+v*cp+3*sp,oz=-v*sp+3*cp;const dx=0,dy=-sp,dz=-cp;let t=0,hit=false;
  for(let n=0;n<90&&t<6;n++){const d=D(ox,oy+dy*t,oz+dz*t);if(d<.002){hit=true;break;}t+=d*.8;}
  const k=j*W+i;if(!hit)continue;const x=ox,y=oy+dy*t,z=oz+dz*t,[nx,ny,nz]=nrm(x,y,z),[a,c]=toB(x,z),q=hq(x,y,z),m=Math.abs(q[0]);
  let sh=1;for(let s=.06,n=0;n<22&&s<2.2;n++){const d=D(x+nx*.02+kl[0]*s,y+ny*.02+kl[1]*s,z+nz*.02+kl[2]*s);sh=Math.min(sh,9*d/s);if(sh<.02)break;s+=Math.max(.03,d);}sh=clamp(sh,0,1);
  let ao=1;for(const h of[.06,.14,.28])ao-=(h-D(x+nx*h,y+ny*h,z+nz*h))*.9;ao=clamp(ao*Math.min(1,.55+y*1.2),.12,1);
  const dif=Math.max(0,nx*kl[0]+ny*kl[1]+nz*kl[2])*sh,rim=Math.pow(1-Math.max(0,nz),2.6)*Math.max(0,nx*.8+.35)*.5,hemi=.5+.5*ny;
  // coat
  const isHead=len(...q)<.62&&q[1]>-.33;const w=noise(x*3,y*3,z*3)*1.6;let al=.62;
  const hw=ss(-.42,-.2,q[1])*ss(.70,.50,len(...q));
  {const st=ss(.15,.9,Math.sin(nap?c*15+w*3.2+y*3:y*24+w*3.4+Math.abs(a)*5-c*4)),front=nap?0:ss(.34,.02,Math.abs(a)-F*.1)*ss(.1,.4,c),tail=ss(.5,.7,Math.abs(a)-F*.4)*ss(.3,.2,y);
   let ab=.64*mix(1,.66,st*(1-front)*(1-tail)*ss(.05,.3,y));ab*=mix(1,.6,tail*ss(-.2,.6,Math.sin((a+c*1.4)*17)));ab=mix(ab,.74,front*.7);
   const fm=ss(.27,.10,m)*ss(.08,.2,q[1]);let ah=.64*mix(1,.62,fm*ss(0,.9,Math.cos(q[0]*46)));ah*=mix(1,.7,ss(.22,.32,m)*ss(.12,.02,q[1])*ss(0,.9,Math.sin(q[1]*42+m*12)));
   const mz=ss(1.25,.7,len(q[0]/.13,(q[1]+.13)/.085,0))*ss(.2,.28,q[2]);ah=mix(ah,.90,mz);al=mix(ab,ah,hw);}
  const fur=(noise(x*46,y*17,z*46)-.5)*.17+(noise(x*20,y*9,z*20)-.5)*.10;
  let l=al*(.14*ao+.95*dif+.22*hemi*ao)+rim+fur*(.35+dif);
  // eyes, nose, mouth
  if(nap&&q[2]>.1){const v=q[1]-.012-Math.pow((m-.147)/.075,2)*.030;if(Math.abs(m-.147)<.078&&Math.abs(v)<.011){l=.02;I[k]=2;}}
  if(q[2]>.18&&!nap){const ex=(m-.147)/.076,ey=(q[1]-.034+(m-.147)*-.28)/.055,r=ex*ex+ey*ey;if(r<1.22){l=.03;I[k]=2;if(r<.86){l=.80-.25*ey;I[k]=1;const pu=(m-.143)/.021;if(pu*pu+ey*ey*.75<.9){l=.02;I[k]=2;}const gx=q[0]-(q[0]>0?.125:-.165),gy=q[1]-.056;if(gx*gx+gy*gy<.00021){l=1;I[k]=3;}}}
   if(m<.045-Math.max(0,-(q[1]+.075))*1.0&&q[1]<-.052&&q[1]>-.098){l=.12;I[k]=2;}
   if(m<.007&&q[1]<=-.098&&q[1]>-.145)l=.1;const my=q[1]+.150-Math.pow((m-.05)/.05,2)*.022;if(m<.105&&Math.abs(my+.012)<.0075)l=.1;}
  L[k]=clamp(l,0,1);Z[k]=3-t;}
 return{W,H,L,Z,I,sc,x0,project:(x,y,z)=>{const v=(y-1.26)*cp-z*sp;return[(x-x0)/sc,(yT-1.26-v)/sc]},headPt:(a,b,c)=>{const p=a*ct-b*st,r=a*st+b*ct;return[p*ch+c*sh+Hc[0],r+Hc[1],-p*sh+c*ch+Hc[2]]}};}
