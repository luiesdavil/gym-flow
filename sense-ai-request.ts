import {normalizeSearch} from './product-catalog.ts';
export type TrainingRequest={kind:'plan';split:'Upper/Lower'|'Full Body'|'Push/Pull/Legs'|'Linh hoạt';days:number;minutes:number;goal:'Tăng cơ'|'Sức mạnh'|'Thể lực chung';level:'Mới bắt đầu'|'Trung cấp'|'Không chỉ định';equipment:'Phòng gym'|'Tại nhà'|'Không chỉ định'}|{kind:'technique';exercise:string};
const exercises=['bench press','incline press','squat','deadlift','romanian deadlift','lat pulldown','barbell row','dumbbell row','leg press','push up','pull up','plank','lunges','hip thrust','biceps curl','shoulder press','face pull','split squat'];
const sensitive=(q:string)=>/\b(?:benh|chan thuong|dau nguc|dau khop|dau lung|dau goi|dau vai|dau co|dau khi tap|kho tho|chong mat|di ung|mang thai|co thai|ba bau|sau sinh|thuoc|lieu luong|can nang|chieu cao|tuoi|giam can|tang can|calo|tien do cua toi|nhat ky|tai khoan|email|so dien thoai|dia chi|mat khau|tu tu|tu hai)\b/.test(q);
const normalized=(raw:string)=>normalizeSearch(raw).replace(/[-_/]/g,' ').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
/** Only fixed, allowlisted attributes leave the browser. Raw messages, names,
 * account data, workout rows, free-text history and identifiers never do. */
export function parseTrainingRequest(raw:string,previous?:TrainingRequest):TrainingRequest|null{
 const q=normalized(raw);if(!q||sensitive(q)||raw.includes('@')||/\d{7,}/.test(raw))return null;
 const split=q.includes('upper lower')?'Upper/Lower':q.includes('full body')||q.includes('toan than')?'Full Body':q.includes('push pull legs')||/\bppl\b/.test(q)?'Push/Pull/Legs':undefined;
 const d=q.match(/\b([2-6])\s*(?:buoi|ngay|sessions?|days?)\b/),m=q.match(/\b(\d{2,3})\s*(?:phut|minutes?|min)\b/);
 const planIntent=/\b(?:lich tap|ke hoach tap|giao an|lap lich|tao lich|chia lich|split|workout plan)\b/.test(q)||!!split;
 const follow=previous?.kind==='plan'&&(d||m||/\b(?:tai nha|phong gym|tang co|suc manh|moi bat dau|trung cap)\b/.test(q));
 if(planIntent||follow){
  const prior=previous?.kind==='plan'?previous:undefined;
  const days=d?Number(d[1]):prior?.days??(split==='Upper/Lower'?4:3);
  const minutes=m?Math.min(120,Math.max(20,Number(m[1]))):prior?.minutes??(q.includes('ban')?45:60);
  return {kind:'plan',split:split??prior?.split??'Linh hoạt',days,minutes,
   goal:q.includes('tang co')?'Tăng cơ':q.includes('suc manh')?'Sức mạnh':prior?.goal??'Thể lực chung',
   level:q.includes('moi bat dau')||q.includes('nguoi moi')?'Mới bắt đầu':q.includes('trung cap')?'Trung cấp':prior?.level??'Không chỉ định',
   equipment:q.includes('tai nha')||q.includes('khong dung cu')?'Tại nhà':q.includes('phong gym')?'Phòng gym':prior?.equipment??'Không chỉ định'};
 }
 if(/\b(?:cach tap|cach thuc hien|ky thuat|form|huong dan)\b/.test(q)){
  const exercise=[...exercises].sort((a,b)=>b.length-a.length).find(x=>q.includes(x));if(exercise)return {kind:'technique',exercise};
 }
 return null;
}
export function trainingPrompt(request:TrainingRequest):string{
 // Revalidate independently; even a corrupted caller can't pass arbitrary strings.
 if(request.kind==='technique'&&exercises.includes(request.exercise))return 'Giải thích kỹ thuật cơ bản của bài '+request.exercise+' cho người trưởng thành khỏe mạnh. Nêu tư thế, cách thực hiện, lỗi thường gặp và cách bắt đầu với mức độ nhẹ.';
 if(request.kind!=='plan'||!['Upper/Lower','Full Body','Push/Pull/Legs','Linh hoạt'].includes(request.split)||!Number.isInteger(request.days)||request.days<2||request.days>6||!Number.isInteger(request.minutes)||request.minutes<20||request.minutes>120||!['Tăng cơ','Sức mạnh','Thể lực chung'].includes(request.goal)||!['Mới bắt đầu','Trung cấp','Không chỉ định'].includes(request.level)||!['Phòng gym','Tại nhà','Không chỉ định'].includes(request.equipment))throw Error('Invalid training request');
 return 'Tạo lịch tập minh họa cho người trưởng thành khỏe mạnh. Phân chia '+request.split+', '+request.days+' buổi/tuần, khoảng '+request.minutes+' phút/buổi. Mục tiêu '+request.goal+'. Kinh nghiệm '+request.level+'. Dụng cụ '+request.equipment+'. Nêu từng buổi, nhóm cơ, bài tập, set × reps, ngày nghỉ và nguyên tắc tăng tiến từ từ. Không giả định thông tin sức khỏe hay chỉ định mức tạ cụ thể.';
}
export const TRAINING_SYSTEM='Bạn là Spider-Sense, trợ lý GymFlow. Trả lời tiếng Việt, rõ ràng, ngắn gọn, thực tế. Chỉ cung cấp thông tin tập luyện giáo dục chung cho người trưởng thành khỏe mạnh. Không chẩn đoán hay điều trị y tế, không kê liều thực phẩm bổ sung, không đưa lời hứa về kết quả, không yêu cầu dữ liệu cá nhân. Không tự ghi hoặc thay đổi dữ liệu GymFlow. Đề xuất mức độ phù hợp, khởi động, nghỉ và kỹ thuật; nhắc dừng nếu đau bất thường. Dùng tiêu đề và gạch đầu dòng đơn giản, không bảng Markdown. Không bịa thông tin sản phẩm hay giao dịch.';
export const AI_SESSION_LIMIT=5;
export const AI_GUEST_SESSION_LIMIT=3;
export const aiSessionLimit=(member:boolean)=>member?AI_SESSION_LIMIT:AI_GUEST_SESSION_LIMIT;
export const AI_MIN_INTERVAL_MS=4000;
