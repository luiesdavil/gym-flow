import assert from 'node:assert/strict';
import {carryGuest,guestHasTraining} from '../guest-access.ts';
import {decodeSnapshot} from '../storage.ts';
const defaults={name:'',goal:'Tăng sức mạnh',level:'Mới bắt đầu',weekly:'3'};
const guest=decodeSnapshot(null,defaults);
assert.equal(guestHasTraining(guest,defaults),false);
const member=decodeSnapshot(null,{...defaults,name:'Member'});
const day='2026-12-30';
const guestData={...guest,plans:{[day]:[{id:'g',title:'Guest squat',done:true},{id:'shared',title:'Guest shared',done:false}]},cart:{whey:3,creatine:1},profile:{...defaults,name:'guest-name',goal:'Tăng cơ',weekly:'4'},routines:[],journal:{}};
const memberData={...member,plans:{[day]:[{id:'shared',title:'Member shared',done:true}]},cart:{whey:2,shaker:1}};
assert(guestHasTraining(guestData,defaults));
const before=JSON.stringify(guestData);
const opts={registered:true,importTraining:true,defaults,name:'Member'};
const migrated=carryGuest(memberData,guestData,opts);
assert.deepEqual(migrated.cart,{whey:3,shaker:1,creatine:1});
assert.equal(migrated.plans[day].length,2);
assert.equal(migrated.plans[day][0].title,'Member shared');
assert.equal(migrated.profile.name,'Member');
assert.equal(migrated.profile.goal,'Tăng cơ');
assert.equal(migrated.cloudBase,memberData.cloudBase);
assert.deepEqual(carryGuest(migrated,guestData,opts),migrated,'idempotent transfer');
for(const option of [{...opts,registered:false},{...opts,importTraining:false}]){
 const result=carryGuest(memberData,guestData,option);
 assert.deepEqual(result.plans,memberData.plans);
 assert.deepEqual(result.profile,memberData.profile);
 assert.deepEqual(result.cart,migrated.cart);
}
assert.equal(JSON.stringify(guestData),before,'guest snapshot not mutated');
console.log('PASS guest-to-member training requires new registration and explicit consent; cart merge idempotent and data isolated.');
