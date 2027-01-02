import sys,json,threading,http.server,functools
from playwright.sync_api import sync_playwright
import os; ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..')) # the app's own folder
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
def start(port=8123):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(Q,directory=ROOT)); threading.Thread(target=s.serve_forever,daemon=True).start()
STUB='''const q=()=>{const p=new Proxy(function(){}, {get(t,k){ if(k==='then') return (r)=>r({data:[],error:null,count:0}); return ()=>p;}, apply(){return p;}}); return p;};
export const createClient=()=>({from:q,rpc:q,auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange(){return{data:{subscription:{unsubscribe(){}}}}},getUser:async()=>({data:{user:null}})}});'''
def page(pw,w=1180,h=820):
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    p=b.new_page(viewport={'width':w,'height':h})
    p.on('pageerror',lambda e:print('PAGEERR',e)); p.on('console',lambda m:print('CON',m.text) if m.type=='error' else None)
    p.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(body=STUB,content_type='text/javascript',headers={'Access-Control-Allow-Origin':'*'}))
    p.route('**/blank.html',lambda r:r.fulfill(body='<!doctype html><meta charset=utf8><body style="margin:0;background:#222"></body>',content_type='text/html'))
    p.goto('http://127.0.0.1:8123/blank.html'); return b,p
