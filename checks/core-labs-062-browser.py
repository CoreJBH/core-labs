import json, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
port=8759
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','-d',str(root/'app')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
  page=b.new_page(viewport={'width':412,'height':915}); errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://localhost:{port}/',wait_until='networkidle')
  page.wait_for_function('!!window.__chat',timeout=60000)
  page.evaluate('()=>window.__chat.speed(1000)')
  scenarios=[('금이랑 은 섞으면 녹는점','질량비'),('금 50 wt% + 은 50 wt% 녹는 범위','1014.1 ~ 1016.0 °C'),('식초 pH 얼마야','2.42'),('소금 10g을 물 200ml에 녹이면 몇 몰이야','0.17112 mol'),('물 어는점에 소금 넣으면','어는점이 내려가요'),('소금 10g을 물 500g에 넣으면 어는점','1.19 °C'),('철 600도에서 무슨 구조야','체심입방'),('알루미늄','알루미늄으로'),('구리 분자 계산','금속 고체'),('금 물에 녹여줘','금속 고체')]
  for q,expect in scenarios:
   page.evaluate('()=>window.__chat.fresh()'); page.locator('#ord').fill(q)
   page.get_by_role('button',name='보내기',exact=True).click()
   page.wait_for_function('!window.__chat.running && !!window.__chat.last?.end',timeout=60000)
   page.wait_for_function('(s)=>Array.from(document.querySelectorAll("article")).at(-1)?.innerText.includes(s)',arg=expect,timeout=10000)
   text=page.locator('article').last.inner_text();assert expect in text,(q,expect,text)
   print('UI PASS',q)
  result=page.evaluate("async () => {const LB=await import('/js/lab.js');const {DB}=window.__chat; await DB.elements();await DB.load();await LB.ready();return await LB.check()}")
  fail=[row for row in result if not row['ok']];print('Numeric',len(result)-len(fail),'/',len(result),fail);assert not fail
  print('Uncaught page errors:',errors);assert not errors; b.close()
finally:
 server.terminate();server.wait()
