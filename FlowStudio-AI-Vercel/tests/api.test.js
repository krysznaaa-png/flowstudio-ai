import test from 'node:test';
import assert from 'node:assert/strict';
import status from '../api/status.js';
import analyze from '../api/analyze.js';
import {PLAN_SCHEMA,validatePlan} from '../lib/plan-schema.js';

const sample=(category='Reklamacje i zgłoszenia')=>({process:category,steps:[{id:'step-0',name:'Wpływ zgłoszenia'},{id:'step-1',name:'Przeklejenie reklamacji do arkusza'},{id:'step-2',name:'Ocena i decyzja uprawnionej osoby'},{id:'step-3',name:'Wysłanie odpowiedzi'}],tools:['E-mail','Arkusz'],problems:'Pracownicy ręcznie przepisują zgłoszenia i tracą czas.',goal:'Ograniczyć ręczne przepisywanie',context:'Mała firma usługowa',volume:12,minutes:15,timeBasis:'work',waitingMinutes:null,followUp:{completed:false,questions:[],answers:[]}});
const plan=(input)=>({summary:'Zidentyfikowano ręczne przenoszenie danych.',findings:[{stepId:input.steps[1].id,status:'reported_problem',observation:'Ręczne przeklejanie do arkusza',rootCauseHypothesis:'Brak jednolitego przepływu danych',changeType:'modify',proposedStep:'Rejestruj reklamację bez ponownego wpisywania',condition:'Po sprawdzeniu możliwości importu i zgodności pól',recommendationTitle:'Ogranicz ręczny przepływ danych',businessReason:'Przeklejanie można zastąpić pojedynczym zapisem.',expectedBenefit:'Mniej ręcznego kopiowania, jeśli rozwiązanie okaże się wykonalne.',risk:'Możliwe błędy importu i dostępów',prerequisite:'Sprawdzenie integracji i zgód',successMetric:'Liczba ponownych wpisów',question:'Czy dane są przepisywane ręcznie?'}],followUpQuestions:[],consultationSummary:'Omówmy dostępne narzędzia i wykonalność.'});
function req(path,body,extra={}){return new Request('https://flowstudio.test'+path,{method:body?'POST':'GET',headers:{'content-type':'application/json','x-flowstudio-request':'1','x-forwarded-for':extra.ip||Math.random().toString(36).slice(2),...(extra.headers||{})},...(body?{body:JSON.stringify(body)}:{})});}

test('status returns false without key and true when present',async()=>{
  delete process.env.OPENAI_API_KEY;
  assert.equal((await (await status.fetch(req('/api/status'))).json()).enabled,false);
  process.env.OPENAI_API_KEY='TEST_NOT_REAL';
  assert.equal((await (await status.fetch(req('/api/status'))).json()).enabled,true);
});

test('server rejects absent consent and invalid input before OpenAI',async()=>{
  process.env.OPENAI_API_KEY='TEST_NOT_REAL';
  assert.equal((await analyze.fetch(req('/api/analyze',{consent:false,input:sample()},{ip:'no-consent'}))).status,400);
  assert.equal((await analyze.fetch(req('/api/analyze',{consent:true,input:{...sample(),steps:[]}},{ip:'invalid'}))).status,422);
  assert.equal((await analyze.fetch(req('/api/analyze',{consent:true,input:sample()},{ip:'wrong-origin',headers:{origin:'https://attacker.test'}}))).status,403);
});

test('model schema is strict and linked to input',()=>{
  assert.equal(PLAN_SCHEMA.additionalProperties,false);
  assert.equal(validatePlan(plan(sample()),sample()).length,0);
  assert.ok(validatePlan({...plan(sample()),findings:[{...plan(sample()).findings[0],stepId:'does-not-exist'}]},sample()).length>0);
});

test('analyze invokes OpenAI securely and returns a compact plan',async()=>{
  process.env.OPENAI_API_KEY='TEST_NOT_REAL';
  const before=globalThis.fetch;
  let outgoing;
  globalThis.fetch=async(url,options)=>{
    assert.equal(url,'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization,'Bearer TEST_NOT_REAL');
    outgoing=JSON.parse(options.body);
    return new Response(JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(plan(sample()))}]}]}),{status:200});
  };
  try{
    const response=await analyze.fetch(req('/api/analyze',{consent:true,input:sample()},{ip:'mock-success'}));
    assert.equal(response.status,200,await response.clone().text());
    const data=await response.json();
    assert.equal(data.plan.findings[0].stepId,'step-1');
    assert.equal(data.engineRevision,8);
    assert.equal(outgoing.store,false);
    assert.equal(outgoing.text.format.type,'json_schema');
    assert.equal(outgoing.text.format.strict,true);
    assert.ok(!JSON.stringify(outgoing).includes('TEST_NOT_REAL'));
  }finally{globalThis.fetch=before;}
});

test('invalid model references return handled failure, not a fabricated TO-BE',async()=>{
  process.env.OPENAI_API_KEY='TEST_NOT_REAL';
  const before=globalThis.fetch;
  const bad=plan(sample());bad.findings[0].stepId='invented-step';
  globalThis.fetch=async()=>new Response(JSON.stringify({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(bad)}]}]}),{status:200});
  try{
    const response=await analyze.fetch(req('/api/analyze',{consent:true,input:sample()},{ip:'bad-response'}));
    assert.equal(response.status,502);
  }finally{globalThis.fetch=before;}
});

test('all four category inputs pass validation',()=>{
  for(const cat of ['Obsługa zapytań klientów','Realizacja zleceń usługowych','Rezerwacja terminów','Reklamacje i zgłoszenia']){
    assert.equal(validatePlan(plan(sample(cat)),sample(cat)).length,0);
  }
});
