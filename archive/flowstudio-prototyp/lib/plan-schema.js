// Mały kontrakt modelu: AI wyjaśnia, CO zmienić. Przeglądarka determiniztycznie tworzy graf.
const str={type:'string'};
const obj=fields=>({type:'object',properties:fields,required:Object.keys(fields),additionalProperties:false});
export const PLAN_SCHEMA=obj({
  summary:str,
  findings:{type:'array',items:obj({
    stepId:str,
    status:{type:'string',enum:['reported_problem','potential']},
    observation:str,
    rootCauseHypothesis:str,
    changeType:{type:'string',enum:['modify','insert_before','insert_after']},
    proposedStep:str,
    condition:str,
    recommendationTitle:str,
    businessReason:str,
    expectedBenefit:str,
    risk:str,
    prerequisite:str,
    successMetric:str,
    question:str
  })},
  followUpQuestions:{type:'array',items:obj({stepId:str,text:str})},
  consultationSummary:str
});

export function validateInput(input){
  const errors=[];
  if(!input||typeof input!=='object'||Array.isArray(input))return ['Brak danych procesu'];
  const bounded=(v,n)=>typeof v==='string'&&v.length<=n;
  if(!bounded(input.process,100)||!['Obsługa zapytań klientów','Realizacja zleceń usługowych','Rezerwacja terminów','Reklamacje i zgłoszenia'].includes(input.process))errors.push('Nieznana kategoria procesu');
  if(!Array.isArray(input.steps)||!input.steps.length||input.steps.length>12||input.steps.some(s=>!s||!/^[-a-zA-Z0-9_]{1,100}$/.test(s.id)||!bounded(s.name,120)||!s.name.trim())||new Set((input.steps||[]).map(s=>s.id)).size!==input.steps?.length)errors.push('Nieprawidłowa lista kroków');
  if(!Array.isArray(input.tools)||!input.tools.length||input.tools.length>16||input.tools.some(t=>!bounded(t,100)))errors.push('Nieprawidłowe narzędzia');
  for(const [name,max] of [['problems',2000],['goal',500],['context',1500]])if(!bounded(input[name],max))errors.push('Nieprawidłowy opis '+name);
  if(input.followUp!==undefined){const f=input.followUp;if(!f||typeof f.completed!=='boolean'||!Array.isArray(f.questions)||!Array.isArray(f.answers)||f.questions.length>3||f.answers.length>3||f.answers.some(a=>!bounded(a.text,1000)||!bounded(a.questionId,100)))errors.push('Nieprawidłowe pytania uzupełniające');}
  if(JSON.stringify(input).length>18000)errors.push('Dane są zbyt obszerne');
  return errors;
}

export function validatePlan(plan,input){
  const errors=[];
  const plain=(v,n=2400)=>typeof v==='string'&&v.length<=n;
  if(!plan||typeof plan!=='object'||Array.isArray(plan))return ['Wynik AI nie jest obiektem'];
  if(!plain(plan.summary)||!plain(plan.consultationSummary))errors.push('Nieprawidłowe podsumowanie');
  if(!Array.isArray(plan.findings)||plan.findings.length>3)errors.push('Maksymalnie trzy propozycje');
  if(!Array.isArray(plan.followUpQuestions)||plan.followUpQuestions.length>3)errors.push('Maksymalnie trzy pytania');
  const stepIds=new Set(input.steps.map(s=>s.id));
  if(new Set((Array.isArray(plan.findings)?plan.findings:[]).map(f=>f?.stepId)).size!==(Array.isArray(plan.findings)?plan.findings.length:0))errors.push('Powtórzony krok w propozycjach');
  const keys=['observation','rootCauseHypothesis','proposedStep','condition','recommendationTitle','businessReason','expectedBenefit','risk','prerequisite','successMetric','question'];
  for(const [index,f] of (Array.isArray(plan.findings)?plan.findings:[]).entries()){
    if(!f||!stepIds.has(f.stepId)) {errors.push('Nieistniejący krok propozycji '+index);continue;}
    if(!['reported_problem','potential'].includes(f.status)||!['modify','insert_before','insert_after'].includes(f.changeType)||keys.some(k=>!plain(f[k])))errors.push('Nieprawidłowe pola propozycji '+index);
    if(['proposedStep','recommendationTitle','businessReason','prerequisite','successMetric'].some(k=>!f[k]?.trim()))errors.push('Pusta istotna treść propozycji '+index);
    if(f.changeType==='modify' && f.proposedStep.trim()===input.steps.find(s=>s.id===f.stepId).name.trim()&&!f.condition.trim())errors.push('Zmiana nie zmienia kroku ani warunku '+index);
    if(/\d+\s*%\s*(?:oszczęd|redukcj)/i.test(f.expectedBenefit))errors.push('Nieuzasadniona procentowa oszczędność');
  }
  for(const q of Array.isArray(plan.followUpQuestions)?plan.followUpQuestions:[])if(!q||!stepIds.has(q.stepId)||!plain(q.text,600)||!q.text.trim())errors.push('Nieprawidłowe pytanie');
  return errors;
}
