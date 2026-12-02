import {validateInput} from '../lib/plan-schema.js';
import {generatePlan} from '../lib/openai.js';

const visitors=new Map();
function reply(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function limitRequest(request){
  const ip=(request.headers.get('x-forwarded-for')||'anonymous').split(',')[0].trim().slice(0,80);
  const now=Date.now(),limit=Math.max(1,Math.min(20,Number(process.env.FLOWSTUDIO_REQUESTS_PER_MINUTE)||4));
  const entry=visitors.get(ip)||{at:now,count:0};if(now-entry.at>=60000){entry.at=now;entry.count=0;}
  entry.count++;visitors.set(ip,entry);
  if(visitors.size>5000){for(const [key,value] of visitors)if(now-value.at>120000)visitors.delete(key);}
  return entry.count<=limit;
}
export default {
  async fetch(request){
    if(request.method!=='POST')return reply({message:'Metoda niedozwolona'},405);
    if(!process.env.OPENAI_API_KEY)return reply({message:'AI nie jest skonfigurowane. Użyj trybu demo albo skonfiguruj OPENAI_API_KEY na Vercel.'},503);
    if(request.headers.get('x-flowstudio-request')!=='1')return reply({message:'Brak nagłówka żądania aplikacji.'},400);
    if(!request.headers.get('content-type')?.startsWith('application/json'))return reply({message:'Wymagany format JSON.'},415);
    const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return reply({message:'Zapytanie musi pochodzić z tej samej witryny.'},403);
    if(!limitRequest(request))return reply({message:'Zbyt wiele analiz w krótkim czasie. Spróbuj później.'},429);
    const declaredSize=Number(request.headers.get('content-length'));
    if(Number.isFinite(declaredSize)&&declaredSize>24000)return reply({message:'Opis procesu jest zbyt długi.'},413);
    let body;try{const raw=await request.text();if(raw.length>24000)return reply({message:'Opis procesu jest zbyt długi.'},413);body=JSON.parse(raw);}catch{return reply({message:'Nieprawidłowy JSON.'},400);}
    if(body?.consent!==true)return reply({message:'Potwierdź zgodę na przesłanie analizy do AI.'},400);
    const errors=validateInput(body.input);if(errors.length)return reply({message:'Nieprawidłowe dane: '+errors.slice(0,2).join(', ')},422);
    try{
      const plan=await generatePlan(body.input);
      return reply({plan,provider:'openai',engineRevision:8});
    }catch(error){
      if(error.name==='TimeoutError'||error.name==='AbortError')return reply({message:'Analiza przekroczyła limit czasu. Możesz spróbować ponownie.'},504);
      // Uporządkowane błędy bez wypisywania danych użytkownika ani kluczy.
      const m=String(error.message||'Błąd AI').slice(0,200);
      if(m.startsWith('Wynik AI wymaga'))return reply({message:m},502);
      if(m.includes('limitu API')||m.includes('limit API'))return reply({message:m},429);
      if(m.startsWith('Błąd usługi'))return reply({message:m},502);
      return reply({message:'Nie udało się przygotować analizy AI. Spróbuj ponownie.'},502);
    }
  }
};
