import test from 'node:test';
import assert from 'node:assert/strict';
import {handleRoom} from '../src/room-api.mjs';
import {categories,makeState,act,expire,needed,demoQuestions,page} from '../src/game.mjs';

class MockBlobs {
  rows=new Map();
  async getWithMetadata(key){
    const row=this.rows.get(key);
    const snap=row?structuredClone(row):null;
    await new Promise(r=>setTimeout(r,Math.random()*10));
    return snap;
  }
  async setJSON(key,data,opts={}){
    const old=this.rows.get(key);
    if(opts.onlyIfNew&&old)return {modified:false};
    if(opts.onlyIfMatch&&old?.etag!==opts.onlyIfMatch)return {modified:false};
    const etag=crypto.randomUUID();
    this.rows.set(key,{data:structuredClone(data),etag,metadata:opts.metadata});
    return {modified:true,etag};
  }
}
async function api(store,body,status=200){
  const res=await handleRoom(new Request('https://example.test/api',{method:'POST',body:JSON.stringify(body)}),store);
  const v=await res.json();
  assert.equal(res.status,status,JSON.stringify(v)); return v;
}

test('complete multi-device room: join concurrently, start, ordered answers, anonymity, scoring and replenish', async()=>{
  const db=new MockBlobs();
  let a=await api(db,{action:'create',name:'Majo',decks:[0,1,2,3,4,5,6,7,8,9],customQ:[],customA:[]});
  const code=a.code;
  assert.match(code,/^[0-9A-F]{8}$/);
  const [b,c,d]=await Promise.all(['B','C','D'].map(name=>api(db,{action:'join',code,name})));
  const key='room-'+code;
  const row=db.rows.get(key); demoQuestions(row.data);
  a=await api(db,{action:'start',code,token:a.token});
  assert.equal(a.state.players.length,4);
  assert.equal(a.state.required,2);
  assert.equal(a.state.hand.length,7);
  let others=await Promise.all([b,c,d].map(p=>api(db,{action:'poll',code,token:p.token})));
  assert(others.every(p=>p.state.hand.length===7));
  assert(others.every(p=>!JSON.stringify(p.state).includes(a.token)));
  const orders=others.map(p=>[p.state.hand[1],p.state.hand[0]]);
  await Promise.all(others.map((p,i)=>api(db,{action:'answer',code,token:p.token,cards:orders[i]})));
  a=await api(db,{action:'poll',code,token:a.token});
  assert.equal(a.state.phase,'judge');
  assert.equal(a.state.answers.length,3);
  assert(a.state.answers.every(x=>x.cards.length===2&&!('player' in x)));
  const chosen=a.state.answers.find(x=>x.cards[0]===orders[0][0]&&x.cards[1]===orders[0][1]);
  assert(chosen);
  a=await api(db,{action:'judge',code,token:a.token,id:chosen.id});
  assert.equal(a.state.result.name,'B');
  assert.equal(a.state.result.score,1);
  assert.deepEqual(a.state.result.cards,orders[0]);
  a=await api(db,{action:'next',code,token:a.token});
  assert.equal(a.state.round,2);
  for(const p of [a,b,c,d]){
    const v=await api(db,{action:'poll',code,token:p.token});
    assert.equal(v.state.hand.length,7);
  }
  await api(db,{action:'poll',code,token:'incorrect'},403);
});

test('double-card deadline is 20 seconds, automatic answers and judge score exactly once',()=>{
  const s=makeState(['A','B','C'],[0,1,2,3,4,5,6,7,8,9]);
  demoQuestions(s); act(s,s.players[0].id,'start');
  assert.equal(needed(s.question),2);
  const deadline=s.deadline;
  assert.ok(deadline-Date.now()<=20000&&deadline-Date.now()>19000);
  assert.equal(expire(s,deadline-1),false);
  assert.equal(expire(s,deadline),true);
  assert.equal(s.phase,'judge');
  assert.equal(s.answers.length,2);
  assert.equal(s.deadline,deadline+20000);
  assert.equal(expire(s,s.deadline),true);
  assert.equal(s.players.reduce((sum,p)=>sum+p.score,0),1);
  assert.equal(expire(s,Date.now()+40000),false);
});

test('130 prompts, 400 answers, 30 double prompts, executable front end',()=>{
  const qs=categories.flatMap(c=>c[1]);
  const ans=categories.flatMap(c=>c[2]);
  assert.equal(qs.length,130);assert.equal(ans.length,400);
  assert.equal(qs.filter(q=>needed(q)===2).length,30);
  assert.equal(new Set(ans).size,400);
  new Function(page.match(/<script>([\s\S]+)<\/script>/)[1]);
  assert(page.includes('Probar ahora contra bots'));
});
