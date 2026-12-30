import type {Snapshot,Profile} from './storage';

// A captured, explicitly opened guest session is the only permitted transfer source.
export function guestHasTraining(snapshot:Pick<Snapshot,'plans'|'journal'|'routines'|'profile'>,defaults:Profile){
 return Object.values(snapshot.plans).some(rows=>rows.length>0)||Object.values(snapshot.journal).some(rows=>rows.length>0)||snapshot.routines.length>0||
  (['name','goal','level','weekly'] as const).some(k=>snapshot.profile[k]!==defaults[k]);
}
function keepBoth<T extends {id:string}>(member:readonly T[],guest:readonly T[]):T[]{
 const seen=new Set(member.map(row=>row.id)),out=[...member];
 for(const row of guest)if(!seen.has(row.id)){seen.add(row.id);out.push(row)}
 return out;
}
function mergeDays<T extends {id:string}>(member:Record<string,T[]>,guest:Record<string,T[]>){
 const out={...member};for(const [day,rows] of Object.entries(guest))out[day]=keepBoth(member[day]??[],rows);
 return out;
}
/** Merge cart without inflating repeated sign-in quantities. Guest training is
 * copied only on a new-account registration with explicit opt-in; the member's
 * existing rows/fields and synchronization base win collisions. Never delete
 * or rewrite the guest snapshot, and never copy its cloud base. */
export function carryGuest(member:Snapshot,guest:Snapshot,options:{registered:boolean;importTraining:boolean;defaults:Profile;name?:string}):Snapshot{
 const cart={...member.cart};for(const [id,quantity] of Object.entries(guest.cart))if(quantity>0)cart[id]=Math.max(cart[id]??0,quantity);
 if(!options.registered||!options.importTraining)return {...member,cart};
 const profile={...member.profile};
 for(const key of ['goal','level','weekly'] as const)if(profile[key]===options.defaults[key])profile[key]=guest.profile[key];
 // Keep the newly chosen account name instead of substituting the guest name.
 if(options.name)profile.name=options.name;
 return {...member,cart,profile,plans:mergeDays(member.plans,guest.plans),journal:mergeDays(member.journal,guest.journal),routines:keepBoth(member.routines,guest.routines)};
}
