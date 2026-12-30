import {parseTrainingRequest,type TrainingRequest} from './sense-ai-request.ts';
import {normalizeSearch} from './product-catalog.ts';
import type {SenseReply} from './spider-sense.ts';
type Plan=Extract<TrainingRequest,{kind:'plan'}>;
const weekdays=['T2','T3','T4','T5','T6','T7','CN'];
type Group='Thân trên'|'Thân dưới'|'Toàn thân'|'Đẩy'|'Kéo'|'Chân'|'Phục hồi nhẹ';
const movement:Record<Group,string[]>={
 'Thân trên':['Chống đẩy nghiêng trên bề mặt chắc','Kéo dây kháng lực hoặc chèo nhẹ','Wall slide','Dead bug'],
 'Thân dưới':['Squat xuống ghế','Glute bridge','Step-up thấp có điểm tựa','Calf raise có điểm tựa'],
 'Toàn thân':['Squat xuống ghế','Chống đẩy nghiêng','Chèo dây nhẹ','Dead bug'],
 'Đẩy':['Chống đẩy tường hoặc nghiêng','Wall slide','Chống đẩy hẹp nhẹ'],
 'Kéo':['Chèo dây kháng lực nhẹ','Bird dog','Prone Y–T chậm'],
 'Chân':['Squat xuống ghế','Glute bridge','Reverse lunge có điểm tựa','Calf raise có điểm tựa'],
 'Phục hồi nhẹ':['Đi bộ thoải mái','Vận động khớp nhẹ']
};
const gym:Partial<Record<Group,string[]>>={
 'Thân trên':['Dumbbell press nhẹ','Seated row nhẹ','Lat pulldown nhẹ','Dead bug'],
 'Thân dưới':['Goblet squat nhẹ','Leg curl nhẹ','Calf raise','Glute bridge'],
 'Toàn thân':['Goblet squat nhẹ','Dumbbell press nhẹ','Seated row nhẹ','Dead bug'],
 'Đẩy':['Dumbbell press nhẹ','Wall slide','Triceps pushdown nhẹ'],
 'Kéo':['Seated row nhẹ','Lat pulldown nhẹ','Face pull nhẹ'],
 'Chân':['Goblet squat nhẹ','Leg curl nhẹ','Calf raise','Glute bridge']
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
export function describeLocalPlan(plan:Plan):SenseReply{
 const sessions=groups(plan);let days=schedule[plan.days]??schedule[3];
 if((plan.split==='Full Body'||plan.split==='Linh hoạt')&&plan.days===4)days=[0,1,2,4];
 if((plan.split==='Full Body'||plan.split==='Linh hoạt')&&plan.days===5)days=[0,1,2,3,4];
 const exercises=plan.minutes<=30?3:4,rest=weekdays.filter((_,i)=>!days.includes(i)).join(', ');
 const note=plan.split==='Push/Pull/Legs'&&plan.days===2?'Với 2 buổi, mẫu ưu tiên toàn thân thay cho PPL để phân bố nhóm cơ.\n':'';
 const rows=sessions.map((g,i)=>{
  const options=(plan.equipment==='Phòng gym'?gym[g]:undefined)??movement[g];
  if(g==='Phục hồi nhẹ')return '• '+weekdays[days[i]]+' · '+g+': '+options.join('; ')+'.';
  return '• '+weekdays[days[i]]+' · '+g+': '+options.slice(0,exercises).join('; ')+'.';
 });
 return {text:'Lịch minh họa '+plan.split+' · '+plan.days+' buổi/tuần · '+'quỹ thời gian '+plan.minutes+' phút/buổi\n'+note+rows.join('\n')+'\n• Nghỉ: '+rest+'.\n\nBắt đầu nhẹ, khởi động, nghỉ đủ; ưu tiên kỹ thuật. Nếu phù hợp, thử 1–2 set nhẹ mỗi bài; không cần tập đến kiệt sức. Đây là mẫu để tham khảo, không phải giáo án cá nhân. Người dưới 18 tuổi nên tập dưới hướng dẫn phù hợp của người lớn/HLV. Dừng nếu có đau bất thường.\n\nBạn có thể hỏi tiếp: “chỉ có 30 phút tại nhà”. Chưa có dữ liệu nào được ghi vào lịch.',action:{screen:'calendar',label:'Mở Tập luyện'}};
}
