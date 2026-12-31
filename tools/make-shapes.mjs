// Only needed if you change the 3D cat: node tools/make-shapes.mjs  -> shapes.json
import {render} from './model.mjs';import fs from 'fs';
const W=600,H=500,CW=3.7,RH=6,cols=Math.floor(W/CW),rows=Math.floor(H/RH),out={sit:[],nap:[]};
for(const nap of[false,true])for(let s=0;s<12;s++){const r=render({W,H,fat:s/11,nap});const g=[];
 for(let j=0;j<rows;j++){let l='';for(let i=0;i<cols;i++){let a=0,n=0,m=0;for(let y=0;y<RH;y+=2)for(let x=0;x<4;x++){const v=r.L[(j*RH+y)*W+Math.floor(i*CW+x*.9)];m++;if(v>=0){a+=v;n++;}}
  l+=n*2<m?'.':Math.min(5,Math.floor(Math.pow(a/n,.88)*7.2));}g.push(l.replace(/\.+$/,''));}
 const P=(a,b,c)=>r.project(...r.headPt(a,b,c)).map(v=>+v.toFixed(1));
 out[nap?'nap':'sit'].push({rows:g,eyes:[P(-.147,nap?.0:.034,.33),P(.147,nap?.0:.034,.33)],nose:P(0,-.07,.38)});console.log(nap,s);}
fs.writeFileSync('shapes.json',JSON.stringify(out));
