from h import *
start(8123)
JS='''async ([eras,N,slips])=>{
const {BOSSES}=await import('/js/world/dig-bosses.js'); const out={};
const W=14,H=15,dt=1/30,ctx=new Proxy({}, {get:()=>()=>({addColorStop(){}}),set:()=>true});
for(const era of eras){ out[era]=[];
 for(const slip of slips){ let wins=0,time=0,left=0,late=0;
 for(let g=0;g<N;g++){ const w={x:112,y:200,dir:'up'}; const fits=(x,y)=>x>21&&x<203&&y>53&&y<219;
  let hearts=5,safe=1.6,swing=0,t=0; const state={era,hp:BOSSES[era].hits,hits:BOSSES[era].hits};
  const boss=BOSSES[era].make({ctx,W,H,walker:w,fits,picture:()=>({image:{},w:72,h:76}),calm:true,play:{on(){}},puff(){},drop(){},state,hurt(){if(safe<=0){hearts--;safe=1.6;}}});
  let key='',wait=0,asleep=false,vx=0,vy=0,re=0;
  while(t<180&&hearts>0&&state.hp>0){ t+=dt; safe-=dt; const d=boss.debug();
   // a new danger: seen after a moment, or missed altogether
   const k=(d.track&&d.track.length?'T'+d.mode:d.mode)+(d.coal||[]).length; if(k!==key){ if(!d.soft){ wait=0.3+Math.random()*0.35; asleep=Math.random()<slip; } else {asleep=false;wait=0.25;} key=k; }
   wait-=dt; re-=dt;
   if(re<=0&&wait<=0){ re=0.1; vx=vy=0;
    if(!asleep){ let best=-1e9;
     const danger=(x,y,s)=>{ let c=0; if(d.soft){c-=Math.hypot(x-d.x,(y-d.y+10)*1.2)*0.1;} else { const dd=Math.hypot(x-d.x,y+4-d.y+12); if(!d.track) c-=Math.max(0,90-dd)*0.25; 
       // a boss that must be led somewhere: stand where it says
       if(d.lure) c-=Math.hypot(x-d.lure.x,y-d.lure.y)*0.12+Math.max(0,40-dd)*0.3; else c-=Math.hypot(x-112,y-140)*0.01; }
      for(const r of d.track||[]){ const inx=Math.min(x+4-r[0],r[0]+r[2]-(x-4)),iny=Math.min(y+8-r[1],r[1]+r[3]-y); if(inx>0&&iny>0)c-=30+Math.min(inx,iny); }
      for(const o of d.coal||[]){ const q=Math.hypot(x-o.x,y+6-o.y); if(q<16)c-=40-q; } return c; };
     for(let a=-1;a<16;a++){ const ux=a<0?0:Math.cos(a*Math.PI/8),uy=a<0?0:Math.sin(a*Math.PI/8); let s=0,x=w.x,y=w.y; for(let i=1;i<=8;i++){ const nx=x+ux*9,ny=y+uy*9; if(fits(nx,y))x=nx; if(fits(x,ny))y=ny; s+=danger(x,y,i)*(i>4?1.5:0.7);} if(s>best){best=s;vx=ux;vy=uy;} } } }
   const nx=w.x+vx*72*dt,ny=w.y+vy*72*dt; if(fits(nx,w.y))w.x=nx; if(fits(w.x,ny))w.y=ny;
   swing-=dt; if(d.soft&&swing<=0&&boss.aim(20)){ swing=0.5; } else if(swing>0&&swing-0<=0.36&&swing+dt>0.36&&boss.aim(27)) boss.hit(1);
   boss.update(dt,safe<=0); }
  if(hearts>0&&state.hp>0) late++;
  if(state.hp<=0){wins++;time+=t;left+=hearts;} }
 out[era].push([slip,Math.round(100*wins/N)+'%',(time/wins).toFixed(0)+'s',(left/wins).toFixed(1),...(late?['ran out of time '+late]:[])]); } }
return out;}'''
with sync_playwright() as pw:
    b,p=page(pw); r=p.evaluate(JS,[sys.argv[1].split(','),500,[0.15,0.3,0.45,0.6]])
    for k,v in r.items(): print(k,v)
    b.close()
