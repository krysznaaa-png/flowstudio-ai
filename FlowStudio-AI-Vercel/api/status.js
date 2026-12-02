module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({message:'Wymagana metoda GET.'});
 return res.status(200).json({enabled:Boolean(process.env.OPENAI_API_KEY)});
};
