const items={white:'White "Health & Wisdom"',black:'Black "Health & Wisdom"'};
const valid=(s,min,max)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max;
export default async function(req){
const reply=(status,ok=false)=>Response.json({ok},{status});
if(req.method!=='POST')return reply(405);
if(!req.headers.get('content-type')?.includes('application/json'))return reply(415);
if(req.headers.get('origin')&&req.headers.get('origin')!==new URL(req.url).origin)return reply(403);
const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID;if(!token||!chat)return reply(503);
let b;try{const raw=await req.text();if(raw.length>8000)return reply(413);b=JSON.parse(raw)}catch{return reply(400)}
if(!b||typeof b!=='object')return reply(400);
let message;
if(b.type==='order'&&Object.hasOwn(items,b.product)&&['S','M','L'].includes(b.size)&&valid(b.name,4,150)&&valid(b.phone,9,40)&&/^\d{9,15}$/.test(b.phone.replace(/\D/g,''))&&['UA','EU'].includes(b.delivery)&&valid(b.address,5,600)){
message='🛍 НОВЕ ЗАМОВЛЕННЯ (twenty two)\nТовар: '+items[b.product]+'\nРозмір: '+b.size+'\nСума: 935 ₴\nКлієнт: '+b.name+'\nТелефон: '+b.phone+'\nАдреса: '+b.address;
}else if(b.type==='support'&&valid(b.contact,2,150)&&valid(b.message,1,2000)){message='❓ НОВЕ ПИТАННЯ\nКонтакт: '+b.contact+'\nПовідомлення: '+b.message}else{return reply(400)}
try{const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text:message}),signal:AbortSignal.timeout(10000)});const d=await r.json();return r.ok&&d.ok?reply(200,true):reply(502)}catch{return reply(502)}
}