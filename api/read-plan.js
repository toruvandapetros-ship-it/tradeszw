export default async function handler(req,res){
 if(req.method!=='POST') return res.status(405).json({error:'POST only'});
 const {image,pdfText}=req.body||{};
 if(!image) return res.status(400).json({error:'No image'});
 const m=image.match(/^data:(.+);base64,(.+)$/);
 if(!m) return res.status(400).json({error:'Bad image'});
 try{
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',{
   method:'POST',
   headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},
   body:JSON.stringify({
    generationConfig:{responseMimeType:'application/json'},
    contents:[{parts:[
     {text:`Read this Zimbabwe house floor plan carefully. Use dimension numbers printed on plan, room labels and room sizes. Return ONLY JSON: {"length_m":number,"width_m":number,"wall_height_m":3,"roof_type":"gable","doors":number,"windows":number,"rooms":[{"name":"Lounge","length_m":number,"width_m":number}],"confidence":number,"unclear":"string"}. length_m and width_m are overall outside house size. If L-shaped, give overall length/width and say L-shaped in unclear. Do not invent: if dimensions unreadable, estimate from rooms and confidence below 60. PDF text: ${pdfText||''}`},
     {inlineData:{mimeType:m[1],data:m[2]}}
    ]}]
   })
  });
  const j=await r.json();
  if(!r.ok) return res.status(500).json({error:j.error?.message||'Gemini error'});
  const txt=j.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');
  res.json(JSON.parse(txt));
 }catch(e){res.status(500).json({error:e.message})}
}
