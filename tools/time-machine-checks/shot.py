from h import *
start()
ERA=sys.argv[1]
SETUP='''async (ERA)=>{ window.D=await import('/js/world/dig.js'); window.V=await import('/js/data/dig-visit.js'); window.R=await import('/js/world/maps/dig-rooms.js'); window.E=await import('/js/world/engine.js'); window.WP=await import('/js/content/dig-weapons.js'); window.FO=(await import('/js/world/dig-play.js')).FOES;
 const file={greeks:['greeks','GREEKS'],egypt:['egypt','EGYPT'],stone_age:['stone-age','STONE_AGE'],ice_age:['ice-age','ICE_AGE'],dinosaurs:['dinosaurs','DINOSAURS']}[ERA];
 window.L=(await import('/js/world/maps/'+file[0]+'.js'))[file[1]]; const S=await import('/js/world/sprites.js'); window.S=S; window.I={...(await S.loadImages()),...(await D.loadDigImages())}; }'''
SHEET='''(from)=>{ document.body.innerHTML=''; document.body.style.cssText='margin:0;background:#222;display:grid;grid-template-columns:repeat(4,1fr);gap:6px';
 const all=[...L.designs.map(d=>['dig',d]),...L.start.map(d=>['start',d]),...L.chest.map(d=>['chest',d])];
 for(const [k,d] of all.slice(from,from+16)){ const r=R.buildRoom({id:'a',name:'x',design:d,doors:{n:'N',e:'E'},kind:k}); const c=document.createElement('canvas'); document.body.append(c); E.createWorld(c,I,r,{picture:true,entry:r.start}); c.style.width='100%'; } }'''
LIVE='''(kind)=>{ document.body.innerHTML='<canvas id=c style="width:100vw;height:100vh;display:block"></canvas>'; document.body.style.cssText='margin:0;background:#222'; const c=document.getElementById('c');
 const child={id:'t1',dig:{}}; let id; if(kind==='boss') id=V.startRun(child,window.ERA,10); else id=V.startRun(child,window.ERA,9); const v=V.visitOf('t1'); let room=v.rooms[id]; if(kind!=='boss') room=Object.values(v.rooms).find(r=>r.foes&&r.foes.length>1)||room; if(kind!=='boss') room.foes=L.foes.map((k,i)=>({kind:k,x:[40,180,110][i],y:[100,105,150][i],hp:FO[k].hits,quick:1}));
 v.hearts=99; const g=new Image(); window.EV=[]; 
 window.WW=E.createWorld(c,I,room,{entry:room.start,play:{visit:v,weapon:WP.weaponOf({}),paused:()=>false,on:(w)=>EV.push(w)}}); return Object.keys(WW); }'''
BOSS={'greeks':[('aim','1',700,0),('roll','2',250,0),('stuck','3',500,0),('aim','4',500,1),('stuck','5',600,1)],'egypt':[('gather','2',700,0),('waves','3',700,0),('yawn','4',600,0),('gather','5',600,1),('waves','6',1500,1),('swipe','7',120,0)],'stone_age':[('aim','1',700,0),('hop','2',220,0),('crack','3',700,0),('split','4',150,0),('wobble','5',600,0),('crack','6',600,1),('split','7',150,1)],'ice_age':[('walk','1',500,0),('rear','2',700,0),('rest','3',650,0),('rear','4',600,1),('rest','5',650,1)],'dinosaurs':[('roar','1',750,0),('stuck','2',700,0),('coil','3',600,0),('roar','4',700,1,(11,4)),('turn','5',200,1,(2,12)),('rest','6',650,1,(11,12)),('gone','7',1900,2)]}.get(ERA) or json.loads(sys.argv[2])
with sync_playwright() as pw:
    b,p=page(pw,1400,1230); p.evaluate(SETUP,ERA); p.evaluate('e=>{window.ERA=e}',ERA)
    for n in (0,16):
        p.evaluate(SHEET,n); p.wait_for_timeout(300); p.screenshot(path=f'/tmp/t/{ERA}-{n}.png')
    p.set_viewport_size({'width':1180,'height':820})
    print(p.evaluate(LIVE,'foes')); p.wait_for_timeout(1500); p.screenshot(path=f'/tmp/t/{ERA}-foes.png')
    p.evaluate(LIVE,'boss')
    def until(mode,name,extra=0,limit=500):
        for i in range(limit):
            m=p.evaluate("()=>WW.dig().boss.mode")
            if m==mode: p.wait_for_timeout(extra); p.screenshot(path=f'/tmp/t/{ERA}-b-{name}.png'); return True
            p.wait_for_timeout(40)
        print('never',mode,m)
    for m,n,e,half,*to in BOSS: # to: where the child walks first. half 2: beaten
        if to: p.evaluate('([x,y])=>{clearInterval(window.T); window.T=setInterval(()=>WW.walkTo({x,y}),200)}',to[0])
        if half==2: p.evaluate("""()=>{const r=Object.values(V.visitOf('t1').rooms)[0]; r.boss.hp=1; clearInterval(window.T); window.T=setInterval(()=>{const d=WW.dig().boss; if(d.soft){WW.walkTo({x:Math.floor((d.x+(d.x>112?-38:38))/16),y:Math.floor((d.y-8)/16)});WW.swing();} else if(d.lure) WW.walkTo({x:Math.floor(d.lure.x/16),y:Math.floor(d.lure.y/16)});},150)}""")
        elif half: p.evaluate("()=>{const r=Object.values(V.visitOf('t1').rooms)[0]; r.boss.hp=Math.floor(r.boss.hits/2)}")
        until(m,n,e)
    print(p.evaluate('()=>[...new Set(EV)]'))
    b.close()
