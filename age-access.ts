// Age is self-declared for each browser session. No date of birth or identity data.
export type AgeAccess='unknown'|'adult'|'denied';
const AGE_KEY='gymflow.adult-access.v1';
let remembered:AgeAccess='unknown';
export function readAgeAccess():AgeAccess{
 try {
  if(typeof sessionStorage!=='undefined'){
   const v=sessionStorage.getItem(AGE_KEY);
   if(v==='adult'||v==='denied')return v;
  }
 }catch{}
 return remembered;
}
export function declareAge(adult:boolean):AgeAccess{
 const current=readAgeAccess();
 if(current==='denied')return current;
 remembered=adult?'adult':'denied';
 try{if(typeof sessionStorage!=='undefined')sessionStorage.setItem(AGE_KEY,remembered)}catch{}
 return remembered;
}
export function adultAdmitted(){return readAgeAccess()==='adult'}
