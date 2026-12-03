// Uruchom: node --test tests/flowstudio-ai.test.cjs
// Wymagane: zależności aplikacji, Playwright z Chromium i openssl.
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {once} = require('node:events');
const fs = require('node:fs/promises');
const https = require('node:https');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {test} = require('node:test');
const {chromium} = require('playwright');

const app = path.resolve(__dirname,'../FlowStudio-AI-Vercel');
const analyzePath = path.join(app,'api/analyze.js');
const status = require(path.join(app,'api/status.js'));
const sendReport = require(path.join(app,'api/send-report.js'));
const localLimitMessage = 'Za dużo prób. Spróbuj ponownie za kwadrans.';
const aiErrorMessage = 'Nie udało się przygotować dodatkowych wskazówek. Twój raport jest dostępny.';
const aiButton = 'Poproś AI o dodatkowe wskazówki';

const suggestions = [
  ['Zbierz wszystkie zgłoszenia firmowe','ZBIERZ wszystkie zgłoszenia z tygodnia w jednym arkuszu.'],
  ['Ustal właściciela sprawy','Przed spotkaniem ustal właściciela sprawy i zapisz jego imię.'],
  ['Przegląd terminów','Zapisz daty odpowiedzi w kalendarzu.']
];

function openAiPlan(input,size){
  return {
    findings:suggestions.slice(0,size).map(([recommendationTitle,proposedStep],index)=>({
      stepId:input.steps[index].id,status:'reported_problem',changeType:'modify',
      observation:'Zgłoszenia są rozproszone.',recommendationTitle,proposedStep,
      businessReason:'Skraca poszukiwanie danych.',prerequisite:'Zbierz dane wejściowe.',
      successMetric:'Kompletna lista.',expectedBenefit:'Wszystkie dane w jednym miejscu.',
      rootCauseHypothesis:'Brak wspólnej listy.',question:'',condition:'',
      risk:'Rozproszona odpowiedzialność.'
    })),
    followUpQuestions:[],summary:'Utwórz wspólną listę.',consultationSummary:''
  };
}

function freshAnalyze(){
  delete require.cache[analyzePath];
  return require(analyzePath);
}

async function call(handler,request){
  let code=0;
  const headers={};
  const response={
    setHeader(name,value){headers[name]=value;},
    status(value){code=value;return this;},
    json(body){return {code,headers,body};}
  };
  return handler(request,response);
}

function analysisRequest(input,ip,headers={},consent=true){
  return {
    method:'POST',
    headers:{origin:'https://test.flowstudio.example',host:'test.flowstudio.example',
      'content-type':'application/json','x-flowstudio-request':'1','x-vercel-forwarded-for':ip,...headers},
    body:{consent,input}
  };
}

async function startSite(t,analyze){
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'flowstudio-test-'));
  t.after(()=>fs.rm(temp,{recursive:true,force:true}));
  const key=path.join(temp,'key.pem'), cert=path.join(temp,'cert.pem');
  execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1',
    '-subj','/CN=localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
  const handlers={'/api/analyze':analyze,'/api/status':status,'/api/send-report':sendReport};
  const errors=[];
  const types={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
    '.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.woff':'font/woff'};
  const server=https.createServer({key:await fs.readFile(key),cert:await fs.readFile(cert)},async (req,res)=>{
    try{
      const {pathname}=new URL(req.url,'https://localhost');
      if(Object.hasOwn(handlers,pathname)){
        const chunks=[];
        for await(const chunk of req)chunks.push(chunk);
        req.body=Buffer.concat(chunks).toString();
        res.status=code=>{res.statusCode=code;return res;};
        res.json=body=>{res.setHeader('content-type','application/json');res.end(JSON.stringify(body));};
        await handlers[pathname](req,res);
        return;
      }
      const file=pathname==='/'?'index.html':pathname.slice(1);
      if(!/^(?:index\.html|(?:assets|lib)\/[a-zA-Z0-9._/-]+)$/.test(file)||file.includes('..')){
        res.writeHead(404).end();
        return;
      }
      res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');
      res.end(await fs.readFile(path.join(app,file)));
    }catch(error){errors.push(error);res.writeHead(500).end();}
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(resolve=>{
    server.close(resolve);
    server.closeAllConnections();
  }));
  return {origin:'https://127.0.0.1:'+server.address().port,errors};
}

test('FlowStudio AI z atrapami OpenAI i Resend',{timeout:90000},async t=>{
  const logic=await import(pathToFileURL(path.join(app,'lib/diagnosis.mjs')).href);
  const report=logic.buildReport(logic.makeExample(),100);
  const input=logic.aiInput(report);
  const testEnv={OPENAI_API_KEY:'local-openai-test-key',RESEND_API_KEY:'local-resend-test-key',
    FLOWSTUDIO_MAIL_FROM:'report@example.test',FLOWSTUDIO_ADVISOR_EMAIL:'advisor@example.test'};
  const original=Object.fromEntries(Object.keys(testEnv).map(name=>[name,process.env[name]]));
  t.after(()=>{for(const [name,value] of Object.entries(original)){
    if(value===undefined)delete process.env[name];
    else process.env[name]=value;
  }});
  Object.assign(process.env,testEnv);
  let upstream=200, planSize=3, openAiCalls=0, receivedInstruction='';
  const sentMail=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const body=JSON.parse(options.body);
    if(url==='https://api.resend.com/emails'){
      sentMail.push(body);
      return Response.json({id:'local-mail'});
    }
    assert.equal(url,'https://api.openai.com/v1/responses');
    openAiCalls++;
    receivedInstruction=body.instructions;
    assert.equal(body.model,'gpt-4.1-mini');
    assert.equal(body.text.format.name,'flowstudio_plan');
    assert.equal(body.text.format.schema.properties.findings.minItems??0,0);
    const modelInput=JSON.parse(body.input[0].content);
    assert.deepEqual(modelInput.existingPriorities,report.top.map(item=>item.title));
    if(upstream===504)throw new DOMException('Limit czasu atrapy','TimeoutError');
    if(upstream!==200)return Response.json({error:{code:'test'}},{status:upstream});
    return Response.json({output_text:JSON.stringify(openAiPlan(modelInput,planSize))});
  });

  await t.test('status ujawnia tylko enabled, a błędne żądania nie docierają do OpenAI',async()=>{
    assert.deepEqual((await call(status,{method:'GET'})).body,{enabled:true});
    delete process.env.OPENAI_API_KEY;
    assert.deepEqual((await call(status,{method:'GET'})).body,{enabled:false});
    const analyze=freshAnalyze();
    const ip='192.0.2.10';
    const run=(headers,consent)=>call(analyze,analysisRequest(input,ip,headers,consent));
    assert.equal((await run()).code,503);
    process.env.OPENAI_API_KEY=testEnv.OPENAI_API_KEY;
    assert.equal((await run({origin:'https://other.example'})).code,403);
    assert.equal((await run({'content-length':'25001'})).code,413);
    assert.equal((await run({},false)).code,400);
    assert.equal(openAiCalls,0);
    for(let i=0;i<5;i++)assert.equal((await run()).code,200);
    const sixth=await run();
    assert.equal(sixth.code,429);
    assert.deepEqual(sixth.body,{message:localLimitMessage});
    assert.equal(openAiCalls,5);
    assert.equal((await call(analyze,analysisRequest(input,'192.0.2.11'))).code,200);
    assert.match(receivedInstruction,/maksymalnie 6 słów/);
    assert.match(receivedInstruction,/maksymalnie 25 słów/);
    assert.match(receivedInstruction,/Nie podawaj kwot, godzin ani procentów/);
    assert.match(receivedInstruction,/existingPriorities to propozycje, które użytkownik już widzi/);
    assert.match(receivedInstruction,/Jeśli nie ma nic nowego, zwróć findings=\[\]/);
  });

  await t.test('mapa odrzuca nowe IP po zapełnieniu i odzyskuje miejsce po 15 minutach',async st=>{
    const analyze=freshAnalyze();
    let now=Date.now();
    st.mock.method(Date,'now',()=>now);
    for(let i=0;i<2500;i++){
      const ip='198.18.'+Math.floor(i/256)+'.'+i%256;
      assert.equal((await call(analyze,analysisRequest(input,ip))).code,200);
    }
    const count=openAiCalls;
    const request=analysisRequest(input,'198.19.0.1');
    assert.equal((await call(analyze,request)).code,429);
    assert.equal(openAiCalls,count);
    now+=15*60*1000;
    assert.equal((await call(analyze,request)).code,200);
  });

  await t.test('przeglądarka: zgoda, brak nowych wskazówek, błędy AI i wysyłka punktu 2',async st=>{
    await assert.rejects(fs.access(path.join(app,'previous.html')),{code:'ENOENT'});
    const {origin,errors}=await startSite(st,freshAnalyze());
    const executablePath=process.env.CHROMIUM_EXECUTABLE_PATH||undefined;
    const browser=await chromium.launch({executablePath});
    st.after(()=>browser.close());
    const openReport=async()=>{
      const page=await browser.newPage({ignoreHTTPSErrors:true,reducedMotion:'reduce',viewport:{width:320,height:844}});
      page.on('pageerror',error=>errors.push(error));
      const statusResponse=page.waitForResponse(origin+'/api/status');
      await page.goto(origin);
      const data=await (await statusResponse).json();
      await page.getByRole('button',{name:'Zobacz fikcyjny przykład',exact:true}).click();
      await page.getByRole('heading',{name:'Twoja diagnoza firmy',exact:true}).waitFor();
      assert.equal(await page.locator('#hourly-rate').count(),0);
      assert.equal(await page.locator('.annual-assumption').innerText(),logic.rateAssumption);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
      return {page,data};
    };
    delete process.env.OPENAI_API_KEY;
    const unavailable=await openReport();
    assert.deepEqual(unavailable.data,{enabled:false});
    assert.equal(await unavailable.page.getByRole('button',{name:aiButton,exact:true}).count(),0);
    await unavailable.page.close();

    process.env.OPENAI_API_KEY=testEnv.OPENAI_API_KEY;
    const available=await openReport();
    const {page}=available;
    assert.deepEqual(available.data,{enabled:true});
    const button=name=>page.getByRole('button',{name,exact:true});
    async function run(choice,code){
      await button(choice).click();
      const dialog=page.getByRole('dialog');
      assert.match(await dialog.innerText(),/serwer przekaże do OpenAI poniższe odpowiedzi/);
      assert.equal(await dialog.getByRole('heading',{name:'Propozycje raportu (już widoczne)'}).count(),1);
      assert.deepEqual(await dialog.locator('.preview ul li').allTextContents(),report.top.map(item=>item.title));
      const consent=dialog.getByRole('checkbox');
      assert.equal(await consent.isChecked(),false);
      const calls=openAiCalls;
      await dialog.getByRole('button',{name:'Wyślij do analizy AI'}).click();
      assert.equal(await dialog.isVisible(),true);
      assert.equal(openAiCalls,calls);
      await consent.check();
      const response=page.waitForResponse(origin+'/api/analyze');
      await dialog.getByRole('button',{name:'Wyślij do analizy AI'}).click();
      assert.equal((await response).status(),code);
    }
    await page.route(origin+'/api/analyze',route=>route.continue({
      headers:{...route.request().headers(),'x-vercel-forwarded-for':'192.0.2.111'}
    }),{times:1});
    planSize=0;
    await run(aiButton,200);
    await page.getByText('AI nie znalazło nic ponad raport.',{exact:true}).waitFor();
    assert.equal(await page.locator('.ai-panel li').count(),0);
    planSize=1;
    await run(aiButton,200);
    const items=page.locator('.ai-panel li');
    await items.first().waitFor();
    assert.deepEqual(await items.allTextContents(),[suggestions[0][1]]);
    planSize=3;
    await run(aiButton,200);
    await items.nth(2).waitFor();
    assert.deepEqual(await items.allTextContents(),[
      suggestions[0][1],suggestions[1][1],suggestions[2].join(' — ')
    ]);

    let choice=aiButton;
    for(const result of [429,502,504]){
      upstream=result;
      await run(choice,result);
      await page.getByText(aiErrorMessage,{exact:true}).waitFor();
      choice='Spróbuj ponownie';
    }
    assert.equal(await page.getByRole('button',{name:/^Punkt 1:/,pressed:true}).count(),1);
    await page.getByRole('button',{name:/^Punkt 2:/}).click();
    await button('Poproś o rozmowę o punkcie 2').first().click();
    await page.getByText('Jak przetwarzam Twoje dane',{exact:true}).click();
    const notice=await page.locator('#advisor-form details').filter({hasText:'Jak przetwarzam Twoje dane'}).innerText();
    for(const provider of ['Vercel','Resend','OpenAI'])assert.match(notice,new RegExp(provider));
    await page.getByLabel('Imię',{exact:true}).fill('Test lokalny');
    await page.getByLabel('E-mail',{exact:true}).fill('test@example.test');
    await page.locator('input[name=mail-consent]').check();
    const response=page.waitForResponse(r=>r.url()===origin+'/api/send-report'&&r.request().method()==='POST');
    await button('Wyślij diagnozę').click();
    const delivery=await response;
    assert.equal(delivery.status(),200);
    assert.equal(Object.hasOwn(delivery.request().postDataJSON(),'rate'),false);
    await page.getByRole('heading',{name:'Diagnoza została wysłana',exact:true}).waitFor();
    assert.equal(sentMail.length,1);
    assert.match(sentMail[0].subject,/^\[PRZYKŁAD\] \[Gorący\] /);
    assert.ok(sentMail[0].text.includes('Wybrany punkt do rozmowy: 2. '+report.top[1].title));
    assert.ok(sentMail[0].text.includes(logic.rateAssumption));
    assert.ok(sentMail[0].text.includes(logic.calculationExplanation));
    assert.equal(Buffer.from(sentMail[0].attachments[0].content,'base64').subarray(0,5).toString(),'%PDF-');
    await page.close();
    assert.deepEqual(errors,[]);
  });
});
