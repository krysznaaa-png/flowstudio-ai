export default {
  async fetch(request){
    if(request.method!=='GET')return Response.json({message:'Metoda niedozwolona'},{status:405});
    return Response.json({enabled:Boolean(process.env.OPENAI_API_KEY),provider:'openai',version:'1.0.0'},
      {headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  }
};
