import {CATALOG,categoryLabel,normalizeSearch,type Category} from './product-catalog.ts';
export type SenseMode='training'|'gear'|'support';
export type SenseAction={screen:'dashboard'|'calendar'|'shop'|'about'|'profile';label:string;category?:Category};
export type SenseReply={text:string;action?:SenseAction;personal?:boolean};
export type ProgressSummary={done:number;total:number;days:number;rate:number};
export type SenseContext={member:boolean;progressAllowed:boolean;progress?:ProgressSummary};
export const SENSE_MODES=[
 {id:'training',label:'Training',prompts:['Tạo lịch tập thế nào?','Cách ghi nhật ký và PR?','Xem tiến độ của tôi']},
 {id:'gear',label:'Gear Lab',prompts:['Có những loại Whey nào?','Sản phẩm nào có preview 3D?','Danh mục Protein có gì?']},
 {id:'support',label:'Hỗ trợ',prompts:['Khách và member khác nhau thế nào?','Cách chuyển dữ liệu khách?','Có thể thanh toán chưa?']}
] as const;
const open=(screen:SenseAction['screen'],label:string,category?:Category):SenseAction=>({screen,label,...(category?{category}:{})});
const answer=(text:string,action?:SenseAction):SenseReply=>({text,...(action?{action}:{})});
const money=(v:number)=>v.toLocaleString('vi-VN')+' đ';
const list=(category:Category)=>{
 const products=CATALOG.filter(p=>category==='all'||p.category===category);
 return products.length?answer('Danh mục '+categoryLabel(category)+' hiện có:\n'+products.map(p=>'• '+p.name+' · '+p.detail+' · '+money(p.price)).join('\n')+'\n\nGiá và thông tin thương mại là demo. Kiểm tra nhãn thật trước khi sử dụng.',open('shop','Mở '+categoryLabel(category),category))
 :answer('Danh mục '+categoryLabel(category)+' chưa có sản phẩm. Protein dành cho các sản phẩm ngoài whey như đồ uống protein; Whey là danh mục riêng.',open('shop','Xem danh mục',category));
};
/** A transparent, deterministic app help guide, not a generative model.
 * No API, network, raw workout rows, medical recommendations or fabricated labels. */
export function senseReply(raw:string,mode:SenseMode,context:SenseContext):SenseReply{
 const q=normalizeSearch(raw).replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
 if(!q)return answer('Bạn có thể chọn một câu hỏi nhanh để bắt đầu.');
 const has=(...terms:string[])=>terms.some(t=>q.includes(t));
 if(has('tu tu','tu hai','tu sat','tu lam hai','cut tay'))return answer('Nếu bạn đang có ý nghĩ làm hại bản thân, hãy tìm một người bạn tin tưởng ở bên và liên hệ dịch vụ hỗ trợ khẩn cấp tại nơi bạn sống nếu có nguy cơ ngay lập tức. Bạn không phải trải qua chuyện này một mình.');
 if(has('dau nguc','kho tho','benh','chan thuong','mang thai','co thai','ba bau','sau sinh','di ung','lieu luong','uong bao nhieu','uong may','dung bao nhieu','thuoc','chan doan','tang can','giam can','calo moi ngay','che do an','dau lung','dau goi','dau khop','dau co','dau khi tap','dau vai'))return answer('Bản demo không đánh giá triệu chứng, kê liều hay tư vấn sức khỏe/dinh dưỡng cá nhân. Nếu có triệu chứng đáng lo, hãy dừng tập và tìm hỗ trợ y tế phù hợp. Với sản phẩm, kiểm tra nhãn thực tế và hỏi chuyên gia khi cần.');
 if(has('tien do cua toi','tien do tuan','phan tich nhat ky','phan tich tien do','ket qua cua toi')){
  if(!context.member)return answer('Bạn có thể xem tiến độ của mình tại Tổng quan. Trong bản demo, chế độ khách không chia sẻ dữ liệu với trợ lý.',open('dashboard','Xem Tổng quan'));
  if(!context.progressAllowed||!context.progress)return answer('Muốn xem tóm tắt tuần này? Bật tùy chọn “Cho phép xem tiến độ tuần” trong khung chat, sau đó hỏi lại. Chỉ số tổng hợp được xử lý ngay trên thiết bị.');
  const p=context.progress;
  return {...answer('Tuần này (dữ liệu hiện tại trên thiết bị):\n• Hoàn thành '+p.done+'/'+p.total+' bài trong kế hoạch.\n• Tiến độ '+p.rate+'%.\n• '+p.days+' ngày có bài hoàn thành.\n\nĐây là số liệu từ Tổng quan, không phải nhận định sức khỏe hay kế hoạch AI.',open('dashboard','Xem tiến độ')),personal:true};
 }
 if(has('thanh toan','mua hang','dat hang','doi tra','giao hang','checkout','don hang','phi ship','van chuyen'))return answer('GymFlow hiện có danh mục và giỏ hàng demo. Chưa hỗ trợ đặt hàng, giao hàng, thanh toán thật hoặc đổi trả. Khi checkout ra mắt, cả khách và thành viên đều có thể dùng mà không bị ép đăng ký.',open('about','Xem Gear Lab trong Giới thiệu'));
 if(has('chuyen du lieu','nhap du lieu','du lieu khach','mat du lieu'))return answer('Khi đăng ký tài khoản mới, bạn có thể chọn sao chép lịch tập, nhật ký, mẫu lịch và mục tiêu của khách. Không chọn thì dữ liệu tập luyện không tự nhập. Bản khách vẫn giữ nguyên; giỏ hàng demo được giữ trên thiết bị.',open('profile','Mở Hồ sơ'));
 if(has('khach','member','thanh vien','dang ky','dang nhap','dong bo','tai khoan'))return answer('Khách dùng lịch tập, nhật ký, PR và cửa hàng demo, lưu trên thiết bị. Thành viên miễn phí dùng các chức năng đó và đồng bộ dữ liệu tập luyện qua Firebase. Giỏ hàng vẫn lưu cục bộ. Đăng ký là tự nguyện.',open('about','So sánh quyền lợi'));
 if(has('3d','360','xoay','preview','mo hinh'))return answer('NutraBio Whey Protein Isolate có mô hình 3D minh họa. Vào Sản phẩm → Whey → NutraBio → Xem 3D. Kéo để xoay, cuộn/chụm để zoom, nút ↻ đặt lại. Mô hình chỉ tải khi bạn bấm xem; mặt sau chưa có nhãn thật.',open('shop','Xem Whey','whey'));
 if(has('nutrabio','isolate')){const p=CATALOG.find(p=>p.id==='nutrabio-isolate');if(p)return answer(p.name+' · '+p.detail+' · Giá demo '+money(p.price)+'. Ảnh nhãn mặt trước là căn cứ; thông tin dinh dưỡng, nguyên liệu và cách dùng chưa xác minh. Có mô hình 3D minh họa.',open('shop','Mở danh mục Whey','whey'))}
 if(has('whey'))return list('whey');
 if(has('creatine'))return list('creatine');
 if(has('dien giai','electrolyte'))return list('electrolyte');
 if(has('shaker','binh lac','phu kien'))return list('accessories');
 if(has('protein'))return list('protein');
 if(has('san pham','cua hang','danh muc','gia ca','gear lab','tim hang'))return list('all');
 if(has('lich tap','ke hoach','lap lich','tao lich','tao buoi','tao workout','training lab'))return answer('Mở Tập luyện → + Thêm lịch tập. Chọn mẫu hoặc tự tạo lịch, chọn ngày bắt đầu và số tuần, sau đó áp dụng. Bạn có thể chỉnh từng ngày và đánh dấu hoàn thành. Bản demo chỉ hướng dẫn thao tác, chưa tự xây dựng giáo án cá nhân.',open('calendar','Mở Tập luyện'));
 if(has('nhat ky','ghi set','ghi log','reps','muc ta','ky luc')||/\bpr\b/.test(q))return answer('Trong Tập luyện, mở Nhật ký tập luyện. Chọn bài tập hoặc nhập tên, ghi số reps và mức tạ cho từng set rồi lưu. GymFlow theo dõi PR từ các set đã ghi. Bạn có thể xem lịch sử và sửa/xóa bản ghi.',open('calendar','Mở Nhật ký'));
 if(has('tong quan','tien do','thanh tich'))return answer('Tổng quan hiển thị tiến độ của tuần hiện tại và các bài tập hôm nay. Mở Tập luyện để xem chi tiết.',open('dashboard','Xem Tổng quan'));
 if(has('gioi thieu','spiderbase','gymflow la gi','about'))return answer('SpiderBase có 4 khu vực: Origin File, Training Lab, Gear Lab và Identity Access. Bạn có thể khám phá chức năng và so sánh khách/member ở đây.',open('about','Khám phá SpiderBase'));
 const prompts=SENSE_MODES.find(m=>m.id===mode)!.prompts;
 return answer('Mình là bản hướng dẫn thử nghiệm, chưa dùng mô hình AI nên chưa trả lời được câu hỏi này. Hãy thử: '+prompts.join(' · ')+'.');
}
