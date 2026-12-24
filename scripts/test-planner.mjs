import assert from 'node:assert/strict';
import {DEFAULT_ROUTINE,applyRoutine,cloneRoutine,routineStats} from '../planner.ts';
const week=new Date(2026,11,28,12),existing={'2026-12-28':[{id:'keep',title:'Existing',done:true}]};
const next=applyRoutine(existing,DEFAULT_ROUTINE,week);
assert.equal(next.added,12);assert.equal(next.firstDay,'2026-12-28');
assert.equal(next.plans['2026-12-28'][0].done,true);
assert.ok(next.plans['2027-01-01']);assert.equal(applyRoutine(next.plans,DEFAULT_ROUTINE,week).added,0);
assert.deepEqual(existing,{'2026-12-28':[{id:'keep',title:'Existing',done:true}]});
const custom={id:'custom',name:'Custom',days:{6:[{id:'a',name:'Row',sets:'2',reps:'15'},{id:'b',name:'Row',sets:'2',reps:'15'}]}};
const result=applyRoutine(next.plans,custom,week);assert.equal(result.added,1);
assert.equal(result.plans['2027-01-03'][0].title,'Row · 2 set × 15');
assert.equal(routineStats(cloneRoutine(DEFAULT_ROUTINE)).exercises,12);
console.log('PASS routine templates, custom plans, rollover, duplicate prevention and preservation.');
const {formatWeekRange}=await import('../planner.ts');
assert.equal(formatWeekRange(new Date(2026,11,28,12)),'28/12/2026 – 3/1/2027');
assert.equal(formatWeekRange(new Date(2026,11,21,12)),'21/12 – 27/12, 2026');
console.log('PASS explicit cross-year week label.');
const {summarizeDashboard}=await import('../planner.ts');
const sample={
 '2026-12-24':[{id:'today',title:'Bench',done:true},{id:'today2',title:'Row',done:false}],
 '2026-12-25':[{id:'week',title:'Squat',done:false}],
 '2026-12-28':[{id:'other',title:'Future',done:true}]
};
const view=summarizeDashboard(sample,new Date(2026,11,24,12));
assert.equal(view.today.length,2);assert.equal(view.todayDone,1);assert.equal(view.weeklyTotal,3);
assert.equal(view.weeklyDone,1);assert.equal(view.rate,33);assert.equal(view.daysActive,1);
assert.equal(summarizeDashboard(sample,new Date(2026,11,28,12)).weeklyTotal,1);
console.log('PASS today dashboard and current-week-only progress.');
