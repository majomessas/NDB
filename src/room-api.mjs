import {makeState,act,view,expire,config,name} from './game.mjs';

const json = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const roomKey=code=>'room-'+code;
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

// Atomic, conditional writes prevent simultaneous players from overwriting each other's moves.
export async function handleRoom(req,store){
  if(req.method!=='POST')return json({error:'Método no permitido'},405);
  let b;
  try{
    const raw=await req.text();
    if(raw.length>25000)return json({error:'Solicitud demasiado larga'},413);
    b=JSON.parse(raw);
    if(!b||typeof b!=='object')throw Error('Solicitud no válida');
  }catch{return json({error:'Solicitud no válida'},400);}
  try {
    if(b.action==='create'){
      const state=makeState([name(b.name)],...config(b));
      for(let i=0;i<10;i++){
        const code=crypto.randomUUID().replaceAll('-','').slice(0,8).toUpperCase();
        const r=await store.setJSON(roomKey(code),state,{onlyIfNew:true,metadata:{updatedAt:Date.now()}});
        if(r.modified){
          const token=state.players[0].id;
          return json({code,token,state:view(state,token)});
        }
      }
      return json({error:'No se pudo generar la sala. Probá otra vez.'},503);
    }
    const code=String(b.code||'').trim().toUpperCase();
    if(!/^[0-9A-F]{8}$/.test(code))return json({error:'El código de sala debe tener ocho caracteres.'},400);
    const key=roomKey(code);
    for(let i=0;i<18;i++){
      const row=await store.getWithMetadata(key,{type:'json',consistency:'strong'});
      if(!row?.data)return json({error:'Sala no encontrada'},404);
      if(row.metadata?.updatedAt&&Date.now()-row.metadata.updatedAt>24*60*60*1000)return json({error:'La sala venció. Creá una partida nueva.'},410);
      const state=row.data;
      let token=b.token;
      const member=state.players.some(p=>p.id===token);
      if(b.action!=='join'&&!member)return json({error:'Jugador no encontrado'},403);
      // Apply the same 20-second cutoffs in the authoritative online room.
      const expired=b.action!=='join'&&expire(state);
      if(!expired){
        if(b.action==='join'){
          if(state.phase!=='lobby'||state.players.length>=15)throw Error('La partida ya empezó o la sala está llena');
          const n=name(b.name);
          if(state.players.some(p=>p.name.toLowerCase()===n.toLowerCase()))throw Error('Ese nombre ya está en uso');
          token=crypto.randomUUID();
          state.players.push({id:token,name:n,score:0,hand:[]});
        }else if(b.action==='poll')return json({code,token,state:view(state,token)});
        else act(state,token,b.action,b);
      }
      const r=await store.setJSON(key,state,{onlyIfMatch:row.etag,metadata:{updatedAt:Date.now()}});
      if(r.modified)return json({code,token,state:view(state,token)});
      await delay(8+Math.random()*32);
    }
    return json({error:'La sala está recibiendo varias jugadas. Probá nuevamente.'},409);
  }catch(e){
    console.error('Room operation:',e?.message);
    return json({error:e?.message||'No se pudo procesar la jugada'},400);
  }
}
