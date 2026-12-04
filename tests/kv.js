// Мок Cloudflare KV для тестов worker.js
module.exports=()=>{const m=new Map();let reads=0,writes=0;return{get:async k=>{reads++;return m.has(k)?m.get(k):null},put:async(k,v)=>{writes++;m.set(k,String(v))},delete:async k=>{m.delete(k)},_m:m,stat:()=>({reads,writes})}};
