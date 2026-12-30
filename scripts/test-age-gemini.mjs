import assert from 'node:assert/strict';
import {prepareGeminiPlan} from '../sense-gemini-plan.ts';
import {createPlanBlueprint} from '../sense-local-plan.ts';
const mem=new Map();globalThis.sessionStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};
const {readAgeAccess,declareAge,adultAdmitted}=await import('../age-access.ts');
assert.equal(readAgeAccess(),'unknown');assert.equal(adultAdmitted(),false);assert.equal(declareAge(true),'adult');assert.equal(adultAdmitted(),true);
assert.equal(declareAge(false),'denied');assert.equal(adultAdmitted(),false);assert.equal(declareAge(true),'denied');
assert.deepEqual([...mem.values()],['denied']);
for(const days of [4,6]){
 const p={kind:'plan',split:'Upper/Lower',days,minutes:45,goal:'Tăng cơ',level:'Mới bắt đầu',equipment:'Phòng gym'};
 const b=createPlanBlueprint(p),d=prepareGeminiPlan(p);
 let rendered='';
 const lines=b.rows.map((r,i)=>JSON.stringify({day:i+1,choices:Array.from({length:r.count},(_,j)=>j)})).join('\n');
 for(let i=0;i<lines.length;i+=5){rendered=d.append(lines.slice(i,i+5));assert(!rendered.includes('choices'))}
 const final=d.finish();assert.equal(final.split('\n').filter(x=>/^• T[2-7]|^• CN/.test(x)).length,days);
 assert(final.includes('Nghỉ'));assert.throws(()=>d.append('x'));
 assert.throws(()=>prepareGeminiPlan({...p,goal:'private data'}));
 assert.throws(()=>prepareGeminiPlan(p).append('{"day":1,"choices":[-1,1,2,3]}\n'));
 assert.throws(()=>prepareGeminiPlan(p).append('{"day":2,"choices":[0,1,2,3]}\n'));
 assert.throws(()=>prepareGeminiPlan(p).append('{"day":1,"choices":[0,1,2,3],"private":"text"}\n'));
 assert.throws(()=>prepareGeminiPlan(p).finish());
}
console.log('PASS age declaration, denied session, complete 4/6-day Gemini streams, validation and private-input rejection.');
