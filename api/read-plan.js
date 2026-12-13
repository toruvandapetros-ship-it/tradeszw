export default async function handler(req,res){
if(req.method!=='POST')return res.status(405).json({error:'POST only'});
const{image}=req.body||{};
if(!image)return res.status(400).json({error:'No image'});
const m=image.match(/^data:(.+);base64,(.+)$/);
if(!m)return res.status(400).json({error:'Bad image'});
try{
const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key='+process.env.GEMINI_API_KEY,{
method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({
generationConfig:{responseMimeType:'application/json',thinkingConfig:{thinkingBudget:0}},
contents:[{parts:[
{text:`Read this Zimbabwe house floor plan. Reply ONLY JSON: {"length_m":0,"width_m":0,"wall_height_m":2.7,"rooms":0,"windows":0,"doors":0,"roof_type":"gable","notes":""} Estimate from dimensions shown. Count rooms, windows, doors.`},
{inlineData:{mimeType:m[1],data:m[2]}}
]}]
})});
const j=await r.json();
if(!r.ok)return res.status(200).json({length_m:0,width_m:0,wall_height_m:2.7,rooms:0,windows:0,doors:0,roof_type:'gable',notes:'ERROR: '+(j.error?.message||JSON.stringify(j))});
const t=j.candidates?.[0]?.content?.parts?.[0]?.text||'{}';
try{return res.status(200).json(JSON.parse(t));}
catch(e){return res.status(200).json({length_m:0,width_m:0,notes:'BAD JSON: '+t.slice(0,300)});}
}catch(e){return res.status(200).json({length_m:0,width_m:0,notes:'ERROR: '+e.message});}
}
