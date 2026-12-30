import {parseTrainingRequest,type TrainingRequest} from './sense-ai-request.ts';
import {normalizeSearch} from './product-catalog.ts';
import type {SenseReply} from './spider-sense.ts';
export type Plan=Extract<TrainingRequest,{kind:'plan'}>;
const weekdays=['T2','T3','T4','T5','T6','T7','CN'];
type Group='Thân trên'|'Thân dưới'|'Toàn thân'|'Đẩy'|'Kéo'|'Chân'|'Phục hồi nhẹ';
const movement:Record<Group,string[]>={
 'Thân trên':['Chống đẩy nghiêng trên bề mặt chắc','Kéo dây kháng lực hoặc chèo nhẹ','Wall slide','Dead bug','Chống đẩy tường'],
 'Thân dưới':['Squat xuống ghế','Glute bridge','Step-up thấp có điểm tựa','Calf raise có điểm tựa','Bird dog'],
 'Toàn thân':['Squat xuống ghế','Chống đẩy nghiêng','Chèo dây nhẹ','Dead bug','Glute bridge'],
 'Đẩy':['Chống đẩy tường hoặc nghiêng','Wall slide','Chống đẩy hẹp nhẹ','Dead bug'],
 'Kéo':['Chèo dây kháng lực nhẹ','Bird dog','Prone Y–T chậm','Wall slide'],
 'Chân':['Squat xuống ghế','Glute bridge','Reverse lunge có điểm tựa','Calf raise có điểm tựa','Step-up thấp có điểm tựa'],
 'Phục hồi nhẹ':['Đi bộ thoải mái','Vận động khớp nhẹ']
};
const gym:Partial<Record<Group,string[]>>={
 'Thân trên':['Dumbbell press nhẹ','Seated row nhẹ','Lat pulldown nhẹ','Dead bug','Wall slide'],
 'Thân dưới':['Goblet squat nhẹ','Leg curl nhẹ','Calf raise','Glute bridge','Step-up thấp có điểm tựa'],
 'Toàn thân':['Goblet squat nhẹ','Dumbbell press nhẹ','Seated row nhẹ','Dead bug','Glute bridge'],
 'Đẩy':['Dumbbell press nhẹ','Wall slide','Triceps pushdown nhẹ','Dead bug'],
 'Kéo':['Seated row nhẹ','Lat pulldown nhẹ','Face pull nhẹ','Bird dog'],
 'Chân':['Goblet squat nhẹ','Leg curl nhẹ','Calf raise','Glute bridge','Step-up thấp có điểm tựa']
};
const schedule:Record<number,number[]>={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,3,4,5],6:[0,1,2,3,4,5]};
function groups(plan:Plan):Group[]{
 const hard=Math.min(plan.days,plan.split==='Upper/Lower'||plan.split==='Push/Pull/Legs'?4:3);
 const seq:Group[]=plan.split==='Upper/Lower'?['Thân trên','Thân dưới','Thân trên','Thân dưới']:
  plan.split==='Push/Pull/Legs'&&hard>=3?['Đẩy','Kéo','Chân','Toàn thân']:Array(hard).fill('Toàn thân');
 // For 5/6 sessions, remaining days are explicitly light recovery, not additional strength sessions.
 if(hard===3&&plan.days===4)return [seq[0],'Phục hồi nhẹ',seq[1],seq[2]];
 if(hard===3&&plan.days>=5)return Array.from({length:plan.days},(_,i)=>i%2===0?seq[i/2]??'Phục hồi nhẹ':'Phục hồi nhẹ');
 if(plan.days===6)return [...seq.slice(0,2),'Phục hồi nhẹ',...seq.slice(2,hard),'Phục hồi nhẹ'];
 return [...seq.slice(0,hard),...Array(plan.days-hard).fill('Phục hồi nhẹ')];
}
/** Only concrete template requests and relevant follow-ups; how-to questions stay in the local app guide. */
export function localPlanRequest(raw:string,previous?:TrainingRequest):Plan|null{
 const q=normalizeSearch(raw).replace(/[-_/]/g,' ');
 if(/\b(?:the nao|o dau|lam sao|cach tao|cach them|cach luu|cach su dung)\b/.test(q)&&!(/\b[2-6]\s*buoi\b/.test(q)||/upper lower|full body|push pull legs/.test(q)))return null;
 const req=parseTrainingRequest(raw,previous);
 if(req?.kind!=='plan')return null;
 // A generic "tạo lịch tập" can mean product navigation; require a concrete schedule or follow-up.
 if(!previous&&!/\b(?:upper lower|full body|toan than|push pull legs|ppl|[2-6]\s*(?:buoi|ngay)|\d{2,3}\s*phut|nguoi ban|tai nha|phong gym)\b/.test(q))return null;
 return req;
}
export type PlanRow={day:string;group:Group;options:string[];count:number};
export type Blueprint={title:string;rows:PlanRow[];footer:string};
export function createPlanBlueprint(plan:Plan):Blueprint{
 const sessions=groups(plan);let days=schedule[plan.days]??schedule[3];
 if((plan.split==='Full Body'||plan.split==='Linh hoạt')&&plan.days===4)days=[0,1,2,4];
 if((plan.split==='Full Body'||plan.split==='Linh hoạt')&&plan.days===5)days=[0,1,2,3,4];
 const exercises=plan.minutes<=30?3:4,rest=weekdays.filter((_,i)=>!days.includes(i)).join(', ');
 const note=plan.split==='Push/Pull/Legs'&&plan.days===2?'Với 2 buổi, mẫu ưu tiên toàn thân thay cho PPL để phân bố nhóm cơ.\n':'';
 const rows=sessions.map((group,i)=>{
  const options=(plan.equipment==='Phòng gym'?gym[group]:undefined)??movement[group];
  return {day:weekdays[days[i]],group,options,count:group==='Phục hồi nhẹ'?options.length:Math.min(options.length,exercises)};
 });
 return {
  title:'Lịch minh họa '+plan.split+' · '+plan.days+' buổi/tuần · quỹ thời gian '+plan.minutes+' phút/buổi\n'+note,
  rows,
  footer:'\n• Nghỉ: '+rest+'.\n\nBắt đầu nhẹ, khởi động, nghỉ đủ; ưu tiên kỹ thuật. Nếu phù hợp, thử 1–2 set nhẹ mỗi bài; không cần tập đến kiệt sức. Đây là mẫu để tham khảo, không phải giáo án cá nhân. Người dưới 18 tuổi nên tập dưới hướng dẫn phù hợp của người lớn/HLV. Dừng nếu có đau bất thường.\n\nBạn có thể hỏi tiếp: “chỉ có 30 phút tại nhà”. Chưa có dữ liệu nào được ghi vào lịch.'
 };
}
export function renderPlanRow(row:PlanRow,choices?:number[]):string{
 const ids=choices??Array.from({length:row.count},(_,i)=>i);
 if(ids.length!==row.count||new Set(ids).size!==ids.length||ids.some(i=>!Number.isInteger(i)||i<0||i>=row.options.length))throw Error('Invalid exercise selection');
 return '• '+row.day+' · '+row.group+': '+ids.map(i=>row.options[i]).join('; ')+'.';
}
export function describeLocalPlan(plan:Plan):SenseReply{
 const b=createPlanBlueprint(plan);
 return {text:b.title+b.rows.map(r=>renderPlanRow(r)).join('\n')+b.footer,action:{screen:'calendar',label:'Mở Tập luyện'}};
}
