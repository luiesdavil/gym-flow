import assert from 'node:assert/strict';
import {weeklyTraining,workoutTotals,workoutProgress} from '../training-insights.ts';
const days=['2026-12-28','2026-12-29','2026-12-30','2026-12-31','2027-01-01','2027-01-02','2027-01-03'];
const journal={
 [days[0]]:[{id:'a',exercise:'Bench press',sets:3,reps:10,kg:20}],
 [days[2]]:[{id:'b',exercise:'Pull-up',sets:2,reps:8,kg:0}],
 '2027-01-04':[{id:'c',exercise:'Outside week',sets:10,reps:10,kg:50}]
};
assert.deepEqual(workoutTotals(journal[days[0]]),{sets:3,reps:30,volume:600});
assert.deepEqual(workoutTotals([]),{sets:0,reps:0,volume:0});
const info=weeklyTraining(days,journal);
assert.equal(info.activity.length,7);
assert.equal(info.days,2);
assert.equal(info.sets,5);
assert.equal(info.volume,600);
assert.equal(info.activity[2].sets,2);
assert.equal(info.activity[1].entries,0);
assert.equal(weeklyTraining(days,{}).sets,0);
assert.equal(workoutProgress(0,0),0);
assert.equal(workoutProgress(1,3),33);
assert.equal(workoutProgress(3,3),100);
assert.equal(workoutProgress(5,3),100);
console.log('PASS Training Hub: planned progress, cross-year journal week, actual set/rep/load totals, zero-weight and empty states.');
