from playwright.sync_api import sync_playwright
from pathlib import Path
import json, traceback
html=Path(__file__).parent.parent.joinpath('public/index.html').read_text()

cats=[
 ('Obsługa zapytań klientów','Wpływ zapytania\nRęczne przeklejenie zapytania do arkusza\nPrzygotowanie wyceny\nWysłanie oferty', 'Ręcznie przepisujemy zapytania do Excela'),
 ('Realizacja zleceń usługowych','Przyjęcie zlecenia\nRęczne przepisanie zlecenia do arkusza\nZaplanowanie wizyty\nWykonanie usługi','Ręczne przepisywanie zleceń zajmuje dużo pracy'),
 ('Rezerwacja terminów','Telefon od klienta\nRęczny wpis do kalendarza\nPotwierdzenie wizyty\nRealizacja wizyty','Podwójne rezerwacje, ręczna obsługa kalendarza'),
 ('Reklamacje i zgłoszenia','Przyjęcie reklamacji\nPrzeklejenie reklamacji do arkusza\nOcena i decyzja\nWysłanie odpowiedzi','Pracownicy przeklejają reklamację do Excela'),
]

def plan(stepid):
 return {'summary':'Warto zmniejszyć liczbę ręcznych wpisów.', 'findings':[{ 'stepId':stepid,'status':'reported_problem','observation':'Ręczna rejestracja danych','rootCauseHypothesis':'Rozdzielone źródła danych','changeType':'modify','proposedStep':'Rejestruj dane bez ponownego wpisywania','condition':'Po sprawdzeniu pól i uprawnień','recommendationTitle':'Ogranicz ręczne przepisywanie','businessReason':'Przepisywanie tych samych danych jest dodatkową czynnością.','expectedBenefit':'Mniej ręcznego kopiowania danych','risk':'Ryzyko rozbieżności pól','prerequisite':'Weryfikacja techniczna sposobu zapisów','successMetric':'Liczba ponownie wpisywanych pól','question':'Czy te dane są faktycznie ręcznie kopiowane?'}], 'followUpQuestions':[], 'consultationSummary':'Warto porozmawiać o integracji.'}

with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 allres=[]
 for cat,steps,problems in cats:
  page=browser.new_page(viewport={'width':1280,'height':900})
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  # Test-only harness: the container disallows HTTP navigation, so simulate HTTPS origin
  # and same-origin API responses. Production HTML is not modified.
  mocked=html.replace('location.protocol', "'https:'")
  inject="""<script>window.fetch=async (url,options)=> { if (url==='/api/status') return new Response(JSON.stringify({enabled:true,provider:'openai'}),{status:200,headers:{'content-type':'application/json'}}); if (url==='/api/analyze') return new Response(JSON.stringify(window.__testPlan),{status:200,headers:{'content-type':'application/json'}}); throw new Error('Unknown API '+url); };</script>"""
  mocked=mocked.replace("<script>\n  'use strict';", inject+"<script>\n  'use strict';")
  assert inject in mocked
  page.add_init_script('window.__testPlan='+json.dumps({'plan':plan('step-1'),'provider':'openai','engineRevision':8})+';')
  # set_content does not always evaluate add_init_script: embed mock before app bootstrap
  mocked=mocked.replace('window.fetch=async', 'window.__testPlan='+json.dumps({'plan':plan('step-1'),'provider':'openai','engineRevision':8})+';window.fetch=async')
  page.set_content(mocked,wait_until='domcontentloaded')
  # Start blank, select process
  page.locator('[data-v5="start-blank"]').click()
  page.select_option('#process',cat)
  print('mode count',page.locator('#analysis-mode').count(), 'modeval',page.locator('#analysis-mode').input_value() if page.locator('#analysis-mode').count() else '-',flush=True)
  if page.locator('#analysis-mode').count(): page.locator('#analysis-mode').select_option('ai')
  page.locator('#steps-text').fill(steps)
  page.locator('#problems').fill(problems)
  # Add at least one tool to blank flow
  page.locator('input[name="tools"][value="Arkusz"]').check()
  page.locator('#volume').fill('20')
  page.locator('#minutes').fill('10')
  page.locator('[data-action="next"][data-page="2"]').click()
  page.locator('[data-action="next"][data-page="3"]').click()
  # wait for preview dialog, explicitly consent
  print('after tobe: ',page.locator('main').inner_text()[:1200], 'modal?',page.locator('#dialog').evaluate('(e)=>e.open'), 'errors',errors,flush=True)
  page.locator('#ai-consent').wait_for(timeout=8000)
  page.locator('#ai-consent').check()
  page.locator('[data-flow="confirm-ai"]').click()
  page.locator('[data-node^="tobe-"]').first.wait_for(timeout=8000)
  labels=page.locator('[data-node^="tobe-"]').all_inner_texts()
  recs=page.locator('.rec-card h3').all_inner_texts()
  main=page.locator('main').inner_text()
  result={'category':cat,'stepCount':len(labels),'modified':any('bez ponownego' in s for s in labels),'recs':recs,'errors':errors,'questions': 'Doprecyzujmy' in main}
  allres.append(result)
  page.screenshot(path=str(Path(__file__).parent.parent/f'test-{len(allres)}.png'),full_page=True)
  page.close()
 browser.close()
 print(json.dumps(allres,ensure_ascii=False,indent=2))
 assert all(r['modified'] and r['recs'] and not r['errors'] for r in allres), 'One of four UI categories failed'
