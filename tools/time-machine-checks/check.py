from h import *
start()
ERA=sys.argv[1]
JS='''async (ERA)=>{
const {DIG_PROPS}=await import('/js/world/dig.js'); const V=await import('/js/data/dig-visit.js'); const {buildRoom}=await import('/js/world/maps/dig-rooms.js');
const {BREAKABLES,FOES}=await import('/js/world/dig-play.js');
const file={greeks:['greeks','GREEKS'],egypt:['egypt','EGYPT'],stone_age:['stone-age','STONE_AGE'],ice_age:['ice-age','ICE_AGE'],dinosaurs:['dinosaurs','DINOSAURS'],romans:['romans','ROMANS']}[ERA];
const L=(await import('/js/world/maps/'+file[0]+'.js'))[file[1]];
const bad=[]; const T=v=>Math.ceil(v/16);
for(const r of V.relicsOf(ERA)) if(!DIG_PROPS[r.picture]) bad.push('no pic '+r.picture);
for(const f of L.foes) if(!FOES[f]||!DIG_PROPS[FOES[f].picture]) bad.push('foe '+f);
let n=0;
for(const kind of ['start','chest','boss','designs']) L[kind].forEach((d,i)=>{ for(const flip of [false,true]) { if(kind==='start'&&flip) continue; n++;
 const tag=kind+i+(flip?'f':''); let r; try { r=buildRoom({id:'a',name:'x',design:d,doors:kind==='boss'?{}:{n:'N',s:'S',e:'E',w:'W'},kind:kind==='designs'?'dig':kind,flip}); } catch(e){bad.push(tag+' '+e.message);continue;}
 const solid=new Map(); const W=14,H=r.grid.length; let br=0;
 for(const p of r.props){const q=DIG_PROPS[p.name]; if(BREAKABLES[p.name]) {br++; if(!DIG_PROPS[BREAKABLES[p.name].broken]) bad.push('broken '+p.name);} const [bw,bh]=q.block; const y=p.y+T(q.h)-bh;
  for(let a=0;a<bw;a++)for(let b=0;b<bh;b++){const X=p.x+a,Y=y+b,k=X+','+Y; if(solid.has(k))bad.push(tag+' overlap '+p.name+'/'+solid.get(k)+' '+k); solid.set(k,p.name); if(X<1||X>12||Y<3||Y>H-2||X===6||X===7||Y===6||Y===7) bad.push(tag+' place '+p.name+' '+k);}}
 for(const b of r.blocked) for(let a=0;a<b[2];a++)for(let c=0;c<b[3];c++) solid.set((b[0]+a)+','+(b[1]+c),'door');
 const wl=(d.wall||[]).map(([m,x])=>[m,x,x+DIG_PROPS[m].w/16]); wl.forEach((a,i)=>{ if(a[1]<1||a[2]>13||(a[1]<6&&a[2]>6)||(a[1]>=6&&a[1]<8)) bad.push(tag+' wall '+a); wl.slice(i+1).forEach(b=>{if(a[1]<b[2]&&b[1]<a[2])bad.push(tag+' wall overlap '+a+' '+b)})});
 const free=(x,y)=>x>0&&x<13&&y>2&&y<H-1&&!solid.has(x+','+y); let tot=0; for(let y=3;y<H-1;y++)for(let x=1;x<13;x++)if(free(x,y))tot++;
 const seen=new Set(['6,6']),q=[[6,6]]; while(q.length){const[x,y]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(free(x+a,y+b)&&!seen.has((x+a)+','+(y+b))){seen.add((x+a)+','+(y+b));q.push([x+a,y+b]);}}
 if(seen.size!==tot) bad.push(tag+' cut off '+(tot-seen.size)); if(kind!=='boss'&&!br) bad.push(tag+' nothing to break'); }});
const child={id:'t1',dig:{}}; let floors=0; const got=new Set();
for(let run=0;run<150;run++){ let id=V.startRun(child,ERA,1); for(let f=1;f<=15;f++){ floors++; const v=V.visitOf('t1'); const rs=Object.values(v.rooms);
  if(f%10){ const ways=rs.reduce((s,r)=>s+r.props.filter(p=>p.way).length+(r.foes||[]).filter(p=>p.way).length,0); if(ways!==1) bad.push('ways '+ways);
   const ch=rs.find(r=>r.chest); const notes=rs.flatMap(r=>r.props.filter(p=>p.note)); if(Boolean(ch)!==(notes.length===1)||(ch&&notes[0].note.ask!==ch.chest.ask)) bad.push('note'); if(ch) got.add(ch.chest.relic.id);}
  else if(rs.length!==1||!rs[0].boss) bad.push('boss room');
  if(f<15) V.nextFloor(child);} }
return {designs:L.designs.length,rooms:n,floors,relics:got.size,quiz:V.quizQuestions(ERA).length,bad:[...new Set(bad)]};}'''
with sync_playwright() as pw:
    b,p=page(pw); print(json.dumps(p.evaluate(JS,ERA),indent=1)); b.close()
