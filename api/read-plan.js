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
{text:`Read this Zimbabwe house floor plan carefully. Reply ONLY JSON in this exact format:
{"length_m":11.25,"width_m":7.6,"wall_height_m":2.7,"rooms":[{"name":"Bedroom 1","length_m":3.6,"width_m":3.0}],"doors":8,"windows":7,"confidence":85,"roof_type":"gable","notes":""}
Rules: length_m and width_m are overall outside dimensions. rooms is a LIST of every labelled room with size. doors total door symbols. windows total window symbols on outside walls. confidence 0-100. Never return 0 if you can estimate.`},
{inlineData:{mimeType:m[1],data:m[2]}}
]}]
})});
const j=await r.json();
if(!r.ok){const e=j.error?.message||'error';return res.status(200).json({length_m:0,width_m:0,wall_height_m:2.7,rooms:[],doors:0,windows:0,confidence:0,roof_type:'ERROR: '+e.slice(0,100)});}
const t=(j.candidates?.[0]?.content?.parts?.[0]?.text||'{}').replace(/```json|```/g,'').trim();
let d;try{d=JSON.parse(t);}catch(e){return res.status(200).json({length_m:0,width_m:0,wall_height_m:2.7,rooms:[],doors:0,windows:0,confidence:0,roof_type:'BAD JSON'});}
if(!Array.isArray(d.rooms))d.rooms=[];
d.confidence=d.confidence||80;
d.doors=d.doors||d.rooms.length+1;
d.windows=d.windows||d.rooms.length;
return res.status(200).json(d);
}catch(e){return res.status(200).json({length_m:0,width_m:0,wall_height_m:2.7,rooms:[],doors:0,windows:0,confidence:0,roof_type:'ERROR: '+e.message});}
}
