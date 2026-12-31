// A cat made of the names of everyone who fed it.
//   node cat.mjs              time passes, redraw
//   node cat.mjs issues.json  feed it from open issues, write replies.json
// Tokens are counted with bpe-lite.
export const CFG={repo:'jschoemaker/jschoemaker',tokenizer:'openai-o200k',usdPerMillion:1,hungerPerHour:2.5,cooldownMin:10,
  quote:['I have reviewed your code.','I sat on it. Approved.'],hungry:['Review blocked:','bowl is empty.'],
  foods:{kibble:{fill:15,fat:.008,color:'#d79a5b'},fish:{fill:25,fat:.014,color:'#6fb7e0'},tuna:{fill:35,fat:.02,color:'#f3a994'}},
  diff:['+ if (cat.sat) approve(pr)','- // TODO: write tests','  const lap = await human.sit()','+ review.status = "purrfect"','- throw new Error("no fish")','  while (hungry) stare(human)','+ merge({ nap: true })']};
export const START={fullness:20,fat:0,meals:0,lastIssue:0,lastFood:null,lastBy:null,updated:null,feeders:{}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export const num=n=>String(n).replace(/\B(?=(\d{3})+$)/g,','),usd=n=>'$'+(n*CFG.usdPerMillion/1e6).toFixed(6),pl=(n,w)=>`${num(n)} ${w}${n===1?'':'s'}`;
export function pass(s,now){const h=s.updated?Math.max(0,(now-Date.parse(s.updated))/36e5):0;s.fullness=clamp(s.fullness-h*CFG.hungerPerHour,0,100);s.fat=clamp(s.fat-h*.0006,0,1);s.updated=new Date(now).toISOString();return s;}
export const mood=s=>s.fullness<30?'hungry':s.fullness<75?'content':'nap';
export function feed(s,food,by,now){const F=Object.hasOwn(CFG.foods,food)?CFG.foods[food]:null;
  if(!F)return{no:`The cat sniffs this and walks away. It eats ${Object.keys(CFG.foods).join(', ')}.`};
  by=String(by).replace(/[^A-Za-z0-9-]/g,'').slice(0,39)||'someone';const me=Object.hasOwn(s.feeders,by)?s.feeders[by]:{n:0,t:0};
  if(now-me.t<CFG.cooldownMin*6e4)return{no:`You just fed it. The cat pretends otherwise, but it can wait ${CFG.cooldownMin} minutes.`};
  s.fullness=clamp(s.fullness+F.fill,0,100);s.fat=clamp(s.fat+F.fat,0,1);s.meals++;s.lastFood=food;s.lastBy=by;s.feeders[by]={n:me.n+1,t:now};
  const e=Object.entries(s.feeders);if(e.length>1500)s.feeders=Object.fromEntries(e.sort((a,b)=>b[1].t-a[1].t).slice(0,1500));
  return{by,food,meal:s.meals,first:!me.n};}
export const newest=s=>Object.entries(s.feeders).sort((a,b)=>(b[0]===s.lastBy)-(a[0]===s.lastBy)||b[1].t-a[1].t);
function fur(s){const L=newest(s);if(!L.length)return{src:' starving ·',hot:()=>false};
  // newest first; regulars get up to 5 tufts; the last guest gets an extra tuft now and then
  const max=Math.max(...L.map(([,x])=>Math.min(5,x.n))),seq=[];for(let r=0;r<max;r++)for(const[k,x]of L)if(Math.min(5,x.n)>r){if(seq.length%30===29)seq.push(s.lastBy);seq.push(k);}
  let src='';const H=[];for(const k of seq){const a=src.length+1;src+=` ${k} ·`;if(k===s.lastBy)for(let i=a;i<a+k.length;i++)H[i]=true;}return{src,hot:i=>!!H[i]};}
// ---------- drawing ----------
const CW=3.7,RH=6,NB='\u00a0',FONT='ui-monospace,Menlo,Consolas,monospace';
const LV=['#1d2432','#38445b','#61769a','#93a7c6','#cfdaea','#ffffff'];
const f1=v=>+v.toFixed(1);
function rows(cells,ox,oy,cw,rh){let o='';cells.forEach((row,j)=>{let run='',c=null,x0=0;const fl=()=>{const t=run.trimEnd();if(c&&t.trim()){const lead=t.length-t.trimStart().length;o+=`<text x="${f1(ox+(x0+lead)*cw)}" y="${f1(oy+j*rh+rh*.8)}" textLength="${f1((t.length-lead)*cw)}" ${c}>${esc(t.trim()).replace(/ /g,NB)}</text>`;}run='';};
  for(let i=0;i<row.length;i++){const q=row[i],k=q?q[1]:null;if(k!==c){fl();c=k;x0=i;}run+=q?q[0]:' ';}fl();});return o;}
export function scene(s,shapes,enc){const m=mood(s),g=shapes[m==='nap'?'nap':'sit'][Math.round(s.fat*11)],F=fur(s),OX=54,OY=2,NC=270,NR=86,cells=[];let p=0;
  for(let j=0;j<NR;j++){const row=Array(NC).fill(null),y=(j+OY)*RH+3,cr=g.rows[j]||'';const line=CFG.diff[j%CFG.diff.length],dc=line[0]==='+'?'class="g"':line[0]==='-'?'class="r"':'class="n"';
    for(let i=0;i<NC;i++){const x=i*CW+2;
      const bw=78-(y-440)*.38,inB=y>=438&&y<492&&Math.abs(x-878)<bw;
      const full=s.fullness>=30&&s.lastFood,h=full?12+s.fullness*.16:0,inF=full&&y<438&&y>438-h&&((x-878)/66)**2+((438-y)/h)**2<1;
      const inHole=!full&&y>=438&&y<444&&Math.abs(x-878)<62;
      if(inHole)continue;
      if(inB){row[i]=['bowl '[i%5],y<446?'class="b2"':'class="b"'];continue;}
      if(inF){row[i]=[(s.lastFood+' ')[(i+j*2)%(s.lastFood.length+1)],`fill="${CFG.foods[s.lastFood].color}"`];continue;}
      const l=cr[i-OX];if(l&&l!=='.'){const k=p%F.src.length;row[i]=[F.src[k],F.hot(k)&&+l>0?(+l>2?'class="h"':'class="h2"'):`fill="${LV[l]}"`];p++;continue;}
      if(((x-512)/284)**2+((y-474)/36)**2<1){const t=line+'   ';row[i]=[t[(i+j*5)%t.length],dc];}}
    cells.push(row);}
  const drawn=F.src.repeat(Math.ceil(p/F.src.length)).slice(0,p),tokens=enc(drawn).length;
  let o='<rect width="1000" height="520" fill="#0b0d12"/>'+`<g font-size="6.1">${rows(cells,0,OY*RH,CW,RH)}</g>`;
  const px=g.eyes.map(([x,y])=>[x+OX*CW,y+OY*RH]),[nx,ny]=[g.nose[0]+OX*CW,g.nose[1]+OY*RH];
  o+=px.map(([x,y],q)=>{const e=q?1:-1;return m==='nap'?`<path d="M${f1(x-12)} ${f1(y-2)}q12 11 24 0" fill="none" stroke="#0b0d12" stroke-width="7" stroke-linecap="round"/><path d="M${f1(x-11)} ${f1(y-2)}q11 9 22 0" fill="none" stroke="#ffb84d" stroke-width="2.2" stroke-linecap="round"/>`
    :`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${e*-15})"><path d="M-17 1Q-6-13 6-11Q14-7 17 0Q7 13-3 12Q-12 10-17 1z" fill="#0b0d12"/><g class="eye"><path d="M-12 1Q-4-9 5-7Q10-4 12 0Q5 8-2 7.500Q-8 6-12 1z" fill="#ffb84d"/><ellipse rx="${m==='hungry'?5.4:2.6}" ry="6.8" fill="#07080b" transform="rotate(${e*15})"/><circle cx="-3.5" cy="-3" r="1.700" fill="#fff"/></g></g>`;}).join('');
  o+=`<path d="M${f1(nx-9)} ${f1(ny-5)}h18l-9 10z" fill="#0b0d12"/><path d="M${f1(nx-6)} ${f1(ny-3)}h12l-6 6.500z" fill="#e58f97"/>`;
  if(m==='nap')o+=['z','z','Z'].map((t,i)=>`<text class="z" style="animation-delay:${i*1.4}s" x="${f1(px[1][0]+40+i*7)}" y="${f1(px[1][1]-60)}" font-size="${18+i*6}" fill="#93a7c6">${t}</text>`).join('');
  const q=m==='hungry'?CFG.hungry:CFG.quote,qc=m==='hungry'?'#ff7a6b':'#fff';
  o+=`<g font-size="18" fill="${qc}"><text x="40" y="62">${esc(q[0])}</text><text x="40" y="87">${esc(q[1])}</text></g>`;
  o+=`<text x="40" y="414" font-size="13" fill="#61769a">THIS CAT IS</text><text x="40" y="446" font-size="32" font-weight="700" fill="#ffb84d">${num(tokens)}</text><text x="40" y="468" font-size="15" fill="#cfdaea">tokens</text><text x="40" y="492" font-size="15" fill="#93a7c6">${usd(tokens)} to read</text>`;
  // newest guest as real tokens
  if(s.lastBy){const t=enc(' '+s.lastBy),fs=Math.min(22,(300-t.length*12)/(s.lastBy.length*.6)),w=t.map(k=>k.text.trim().length*fs*.6+8),tot=w.reduce((a,b)=>a+b+4,-4);let x=960-tot;
    o+=`<text x="960" y="56" font-size="13" text-anchor="end" fill="#61769a">NEWEST FUR</text>`+t.map((k,i)=>{const v=k.text.trim(),r=`<rect x="${f1(x)}" y="68" width="${f1(w[i])}" height="34" rx="5" fill="${['#ffb84d','#5fd3a6','#74aaff','#cf9bff','#ff8a75'][i%5]}"/><text x="${f1(x+4)}" y="${f1(85+fs*.35)}" font-size="${f1(fs)}" font-weight="700" fill="#0b0d12" textLength="${f1(w[i]-8)}" lengthAdjust="spacingAndGlyphs">${esc(v)}</text>`+(w[i]>30||t.length<5?`<text x="${f1(x+w[i]/2)}" y="117" font-size="${w[i]<30?8:10}" text-anchor="middle" fill="#61769a">${k.id}</text>`:'');x+=w[i]+4;return r;}).join('')+`<text x="960" y="140" font-size="15" text-anchor="end" fill="#cfdaea">${pl(t.length,'token')} · ${usd(t.length)}</text>`;
  }else o+=`<text x="960" y="62" font-size="18" text-anchor="end" fill="#ffb84d">your name here</text>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" width="1000" height="520" role="img" aria-label="${esc(alt(s,tokens))}"><style>text{font-family:${FONT};white-space:pre}[font-size="6.1"]{font-weight:700}.h{fill:#ffb84d}.h2{fill:#a8712a}.g{fill:#23694f}.r{fill:#7c3338}.n{fill:#2f394b}.b{fill:#d6574a}.b2{fill:#ff8a7a}.eye{animation:e 5s infinite}@keyframes e{0%,94%{opacity:1}96%,98%{opacity:0}}.z{animation:z 4.2s linear infinite;opacity:0}@keyframes z{15%{opacity:1}100%{transform:translate(26px,-70px);opacity:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}.z{opacity:1}}</style>${o}</svg>`.replace(/(\.\d)00\b/g,'$1');
  return{svg,tokens};}
export const alt=(s,n)=>`A cat drawn from the names of the ${pl(Object.keys(s.feeders).length,'person').replace('persons','people')} who fed it, ${num(n)} tokens long. It is ${({hungry:'hungry',content:'content',nap:'asleep'})[mood(s)]}. ${(mood(s)==='hungry'?CFG.hungry:CFG.quote).join(' ')}`;
export function button(k,enc){const F=CFG.foods[k],cw=4.6,rh=7.4,cells=[];const inside={fish:(x,y)=>((x-138)/62)**2+((y-62)/33)**2<1||(x>188&&x<232&&Math.abs(y-62)<(x-184)*.62),tuna:(x,y)=>((x-150)/60)**2+((y-38)/15)**2<1?2:Math.abs(x-150)<60&&y>=38&&y<88+12*Math.sqrt(Math.max(0,1-((x-150)/60)**2)),kibble:(x,y)=>y>18&&y<108&&Math.abs(x-150)<36+(y-18)*.13?(y<34?2:1):0}[k];
  let p=0;const w=k+' ';for(let j=0;j<16;j++){const row=[];for(let i=0;i<65;i++){const x=i*cw+2,y=j*rh+4,v=inside(x,y);if(!v){row.push(null);continue;}const eye=k==='fish'&&(x-100)**2+(y-54)**2<26;const sh=k==='fish'?(y-30)/66:(x-90)/120;row.push(eye?[' ',null]:[w[p++%w.length],`fill="${F.color}" opacity="${v===2?1:sh<.35?.95:sh<.7?.7:.45}"`]);}cells.push(row);}
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 180" width="300" height="180" role="img" aria-label="Feed ${k}"><style>text{font-family:${FONT};white-space:pre;font-weight:700}</style><rect x="3" y="3" width="294" height="174" rx="16" fill="#0b0d12" stroke="#38445b" stroke-width="3"/><g font-size="7.6">${rows(cells,0,8,cw,rh)}</g><text x="150" y="146" font-size="25" text-anchor="middle" fill="#fff">${k}</text><text x="150" y="166" font-size="14" text-anchor="middle" fill="${F.color}">+${F.fill} belly · ${pl(enc(' '+k).length,'token')}</text></svg>`;}
export function readme(s,tokens){const u=(t,b)=>`https://github.com/${CFG.repo}/issues/new?title=${encodeURIComponent(t)}&body=${encodeURIComponent(b)}`,L=newest(s);
  return`<p align="center"><a href="https://github.com/${CFG.repo}/issues?q=is%3Aissue+is%3Aclosed"><img src="${s.files?.at(-1)??'assets/cat.svg'}" width="100%" alt="${esc(alt(s,tokens))}"></a></p>
<p align="center">${Object.keys(CFG.foods).map(k=>`<a href="${u('feed: '+k,'Just press Create. In about a minute your name becomes part of the cat.')}"><img src="assets/${k}.svg" width="30%" alt="Feed ${k}"></a>`).join(' ')}</p>
<p align="center"><b>Feed it and your name becomes part of its fur.</b> Tap a food, then press Create.<br>
<sub>${L.length?`Newest fur: ${L.slice(0,8).map(([k])=>`<a href="https://github.com/${k}">${k}</a>`).join(' · ')}<br>`:'Nobody has fed it yet.<br>'}${pl(s.meals,'meal')} · belly ${Math.round(s.fullness)}% · counted with <a href="https://github.com/jschoemaker/bpe-lite">bpe-lite</a> (o200k) at $${CFG.usdPerMillion} per million tokens</sub></p>
`;}
export function reply(r,s,tokens,enc){if(r.no)return r.no;const t=enc(' '+r.by);return`Meal #${r.meal}: ${r.food}. ${r.first?'You are fur now.':'You are more fur now.'}\n\n\`${t.map(k=>k.text.trim()).join(' · ')}\` = ${pl(t.length,'token')}\n\nThe whole cat now costs ${num(tokens)} tokens (${usd(tokens)}) to read.\n\n> ${(mood(s)==='hungry'?CFG.hungry:CFG.quote).join(' ')}`;}
// ---------- main ----------
if(typeof process!=='undefined'&&process.argv?.[1]?.endsWith('cat.mjs')){const fs=await import('node:fs'),{encode,decode}=await import('bpe-lite');
  const enc=t=>encode(t,CFG.tokenizer).map(id=>({id,get text(){return decode([id],CFG.tokenizer)}})),shapes=JSON.parse(fs.readFileSync(new URL('shapes.json',import.meta.url),'utf8'));
  const s=fs.existsSync('state.json')?JSON.parse(fs.readFileSync('state.json','utf8')):structuredClone(START),now=Date.now(),done=[];pass(s,now);
  if(process.argv[2])for(const i of JSON.parse(fs.readFileSync(process.argv[2],'utf8')).sort((a,b)=>a.number-b.number)){const t=/^\s*feed:\s*([a-z]+)\s*$/i.exec(i.title);if(!t)continue;
    if(i.number<=s.lastIssue){done.push([i.number,{no:'The cat already ate this one.'}]);continue;}done.push([i.number,feed(s,t[1].toLowerCase(),i.author?.login??'someone',now)]);s.lastIssue=i.number;}
  const{svg,tokens}=scene(s,shapes,enc);fs.mkdirSync('assets',{recursive:true});
  // GitHub caches images by path for minutes, so every drawing gets a new name. The last few stay for pages already open.
  const file=`assets/cat-${s.meals}-${Math.round(s.fullness)}-${tokens}.svg`;s.files=[...(s.files??[]).filter(f=>f!==file),file].slice(-5);fs.writeFileSync(file,svg);
  for(const f of fs.readdirSync('assets'))if(/^cat.*\.svg$/.test(f)&&!s.files.includes('assets/'+f))fs.unlinkSync('assets/'+f);
  for(const k in CFG.foods)fs.writeFileSync(`assets/${k}.svg`,button(k,enc));
  fs.writeFileSync('README.md',readme(s,tokens));fs.writeFileSync('state.json',JSON.stringify(s)+'\n');fs.writeFileSync('replies.json',JSON.stringify(done.map(([number,r])=>({number,body:reply(r,s,tokens,enc)}))));console.log(mood(s),tokens,'tokens',(svg.length/1024|0)+'KB');}
