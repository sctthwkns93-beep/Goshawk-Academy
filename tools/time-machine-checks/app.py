from h import *
start()
ERA=sys.argv[1]
GO='''async (name)=>{ for(const f of ['app','runner','world']) {} const html=await (await fetch('/index.html')).text(); const d=new DOMParser().parseFromString(html,'text/html'); for(const l of d.querySelectorAll('link[rel=stylesheet]')) { const n=document.createElement('link'); n.rel='stylesheet'; n.href=new URL(l.getAttribute('href'),location.origin+'/').href; document.head.append(n);} 
 document.body.style.cssText=''; document.body.innerHTML='<div id="app"></div>'; window.__worldTest=true;
 const rw=await import('/js/data/rewards.js'); const S=await import('/js/data/dig-save.js'); const CH=(await import('/js/world/character.js')).characterOf({}); const mk=(n)=>({id:'c-'+n,nickname:n,name:n,year_group:5,avatar:{character:CH},dig:{coins:50,bosses:n==='tester'?{}:{victorians:1,tudors:1,vikings:1,saxons:1,romans:1}},cave_on:true,plaza_games_on:true});
 const c=mk(name); window.C=c; rw.noteTesters([c]); const W=await import('/js/screens/world.js'); const H=await import('/js/world/maps/history.js'); W.showWorld(c,{onBack(){},onParent(){},at:{room:'history',entry:null}}); }'''

def clear(p,n=6):
    for k in range(n):
        x=p.query_selector('.overlay .row .btn, .overlay .btn')
        if not x: break
        x.click(); p.wait_for_timeout(350)
with sync_playwright() as pw:
    b,p=page(pw,*(json.loads(sys.argv[2]) if len(sys.argv)>2 else (1180,820)))
    for who in ('lily','tester'):
        p.goto('http://127.0.0.1:8123/blank.html'); p.evaluate("()=>localStorage.clear()"); p.evaluate(GO,who); p.wait_for_function("()=>window.__room",timeout=20000); p.wait_for_timeout(800); clear(p)
        p.evaluate("()=>__world.goToSpot('time_machine',true)"); p.wait_for_selector('.era-list',timeout=15000); p.wait_for_timeout(300)
        print(who,p.evaluate("()=>[...document.querySelectorAll('.era-list li')].map(l=>l.innerText.replace(/\\n/g,' | '))"))
        p.screenshot(path=f'/tmp/t/app-{who}-list.png')
    name=p.evaluate("async e=>(await import('/js/content/time-machine.js')).ERAS.find(x=>x.id===e).name",ERA)
    p.click(f'button[aria-label="{name}, the boss"]'); p.wait_for_function("()=>__room().id.includes('boss')",timeout=15000); p.wait_for_timeout(1200)
    p.screenshot(path='/tmp/t/app-boss-words.png'); clear(p)
    # an honest enough fight: dodge nothing, but hearts topped up; swing when it is soft
    p.evaluate("""async()=>{ const V=await import('/js/data/dig-visit.js'); window.KEEP=setInterval(()=>{const v=V.visitOf(C.id); if(v) v.hearts=Math.max(v.hearts,4); const d=window.__world&&__world.dig&&__world.dig(); if(!d||!d.boss) return; const go=d.boss.soft?{x:Math.floor((d.boss.x+(d.boss.x>112?-44:44))/16),y:Math.floor((d.boss.y-6)/16)}:(d.boss.bell||d.boss.lure); if(go){ if(d.boss.soft) __world.swing(); } },120); }""")
    import time; t0=time.time(); won=False; soft=False
    while time.time()-t0<150:
        d=p.evaluate("()=>{const d=__world.dig&&__world.dig(); return d&&d.boss&&{...d.boss,coal:0,track:0}}")
        if not d: break
        if d['hp']<=0: won=True; break
        if d['soft']:
            if not soft: soft=True; p.wait_for_timeout(350); p.screenshot(path='/tmp/t/app-soft.png')
            tx=d['x']+(-38 if d['x']>112 else 38); p.evaluate("([x,y])=>{try{__world.walkTo({x:Math.floor(x/16),y:Math.floor(y/16)})}catch(e){window.ERR=String(e)}}",[tx,d['y']-8])
        elif d.get('lure'): p.evaluate("([x,y])=>{try{__world.walkTo({x:Math.floor(x/16),y:Math.floor(y/16)})}catch(e){window.ERR=String(e)}}",[d['lure']['x'],d['lure']['y']]) # led somewhere first
        p.wait_for_timeout(200)
    print('won',won,d, p.evaluate("()=>window.ERR")); p.screenshot(path='/tmp/t/app-win.png')
    p.wait_for_timeout(4200); p.screenshot(path='/tmp/t/app-prize.png'); print('prize:',p.evaluate("()=>[...document.querySelectorAll('.overlay')].map(o=>o.innerText.slice(0,160))"))
    for k in range(6):
        x=p.query_selector('.overlay .btn'); 
        if x: x.click(); p.wait_for_timeout(600)
    p.evaluate("()=>{clearInterval(KEEP); __enter('history')}"); p.wait_for_function("()=>__room().id==='history'"); p.wait_for_timeout(900); clear(p)
    p.evaluate("()=>__world.goToSpot('dig_museum',true)"); p.wait_for_selector('.overlay',timeout=15000); p.wait_for_timeout(400); p.screenshot(path='/tmp/t/app-museum.png')
    print('saved',p.evaluate("()=>localStorage.getItem('goshawk.dig.'+C.id)"))
    b.close()
