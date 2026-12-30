export const CATEGORIES=[
 {id:'all',label:'Tất cả'},
 {id:'whey',label:'Whey'},
 {id:'protein',label:'Protein'},
 {id:'creatine',label:'Creatine'},
 {id:'electrolyte',label:'Điện giải'},
 {id:'accessories',label:'Phụ kiện'}
] as const;
export type Category=typeof CATEGORIES[number]['id'];
export type ProductCategory=Exclude<Category,'all'>;
export type LabelField={label:string;value?:string};
export type ProductDetails={
 description:string;highlights?:string[];ingredients?:string[];servingSize?:string;nutrition?:LabelField[];
 flavor?:string;directions?:string;allergens?:string;storage?:string;specifications?:LabelField[];
 labelSource?:string;sampleData?:boolean;
};
export type Product={id:string;name:string;detail:string;price:number;category:ProductCategory;tag:string;details?:ProductDetails;demoListing?:boolean;model3d?:string};
export const CATALOG:Product[]=[
 {id:'whey',name:'Whey Protein',detail:'Bột protein · 1 kg',price:790000,category:'whey',tag:'WHEY',details:{
  sampleData:true,
  description:'Mẫu whey protein vị chocolate dạng bột, đóng hũ 1 kg. Phần mô tả minh họa một hồ sơ sản phẩm có thông tin về công thức, khẩu phần, hương vị và cách pha. Đây không phải một sản phẩm thương mại đã được xác minh.',
  highlights:['Dạng bột','Quy cách 1 kg','Vị chocolate (mẫu)'],
  ingredients:['Whey protein cô đặc (concentrate)','Whey protein phân lập (isolate)','Bột cacao','Lecithin hướng dương','Chất tạo ngọt sucralose'],
  servingSize:'30 g (1 muỗng mẫu)',
  nutrition:[{label:'Năng lượng',value:'120 kcal'},{label:'Protein',value:'24 g'},{label:'Carbohydrate',value:'3 g'},{label:'Chất béo',value:'1,5 g'},{label:'Đường',value:'1 g'},{label:'Natri',value:'100 mg'}],
  flavor:'Chocolate',
  directions:'Ví dụ nội dung trên nhãn: 1 muỗng (30 g) pha với 200–250 ml nước, lắc đến khi tan. Đây chỉ là mẫu trình bày, không phải hướng dẫn sử dụng sản phẩm thật.',
  allergens:'Ví dụ nhãn dị ứng: có thành phần từ sữa. Chưa xác nhận dị nguyên của bất kỳ sản phẩm thật nào.',
  storage:'Ví dụ nội dung bảo quản: đậy kín nắp, để nơi khô ráo và tránh ánh nắng trực tiếp.'
 }},
 {id:'creatine',name:'Creatine Monohydrate',detail:'Bột creatine · 300 g',price:390000,category:'creatine',tag:'CREATINE',details:{description:'Creatine Monohydrate dạng bột, quy cách minh họa 300 g. Hàm lượng, độ tinh khiết và các nguyên liệu khác chưa có nhãn để xác nhận.',highlights:['Dạng bột','Quy cách 300 g'],nutrition:[{label:'Creatine monohydrate / khẩu phần'},{label:'Năng lượng (nếu ghi trên nhãn)'}]}},
 {id:'electro',name:'Electrolyte Mix',detail:'Điện giải · 20 gói',price:260000,category:'electrolyte',tag:'HYDRATION',details:{description:'Hỗn hợp điện giải đóng gói trong danh mục minh họa của GymFlow, quy cách 20 gói. Thành phần và hàm lượng khoáng chất cần đối chiếu với nhãn thực tế.',highlights:['Dạng gói','Quy cách 20 gói'],nutrition:[{label:'Natri'},{label:'Kali'},{label:'Magie'},{label:'Đường'},{label:'Năng lượng'}]}},
 {id:'shaker',name:'GymFlow Shaker',detail:'Bình lắc · 700 ml',price:149000,category:'accessories',tag:'GEAR',details:{description:'Bình lắc GymFlow với dung tích minh họa 700 ml, dành cho việc pha và mang theo đồ uống. Hình ảnh là thiết kế mô phỏng, chưa có thông số vật liệu từ nhà sản xuất.',highlights:['Bình lắc','Dung tích 700 ml'],specifications:[{label:'Dung tích',value:'700 ml'},{label:'Chất liệu'},{label:'Kích thước'},{label:'Phụ kiện đi kèm'}]}},
 {id:'nutrabio-isolate',name:'NutraBio Whey Protein Isolate',detail:'Unflavored · 1,436 kg · 50 khẩu phần',price:1590000,category:'whey',tag:'ISOLATE',demoListing:true,model3d:'/showcase/nutrabio-whey.glb',details:{
  description:'Whey Protein Isolate vị không hương liệu (Unflavored). Hình ảnh mặt trước do bạn cung cấp ghi 50 khẩu phần và khối lượng tịnh 1.436 g. Sản phẩm được đưa vào Gear Lab để thử trải nghiệm xem hộp 3D, không phải danh sách bán hàng chính thức.',
  highlights:['Whey Isolate','Unflavored','50 khẩu phần'],
  flavor:'Unflavored (không hương liệu)',
  labelSource:'Ảnh nhãn mặt trước do người dùng cung cấp. Giá là dữ liệu demo; bảng dinh dưỡng, nguyên liệu, cách sử dụng và nhãn mặt sau chưa được xác minh.',
  nutrition:[{label:'Năng lượng'},{label:'Protein'},{label:'Carbohydrate'},{label:'Chất béo'},{label:'Đường'},{label:'Natri'}]
 }}
];
// Protein is independent from Whey and reserved for non-whey products, including protein drinks.
export const PRICE_RANGES=[
 {id:'all',label:'Tất cả mức giá'},
 {id:'under200',label:'Dưới 200.000 đ'},
 {id:'200to500',label:'200.000 – 500.000 đ'},
 {id:'over500',label:'Trên 500.000 đ'}
] as const;
export const SORTS=[
 {id:'default',label:'Mặc định'},
 {id:'priceAsc',label:'Giá thấp đến cao'},
 {id:'priceDesc',label:'Giá cao đến thấp'},
 {id:'nameAsc',label:'Tên A–Z'}
] as const;
export type PriceRange=typeof PRICE_RANGES[number]['id'];
export type Sort=typeof SORTS[number]['id'];
export type StoreFilters={query:string;category:Category;price:PriceRange;sort:Sort};
export const DEFAULT_FILTERS:StoreFilters={query:'',category:'all',price:'all',sort:'default'};
export const categoryLabel=(id:Category)=>CATEGORIES.find(c=>c.id===id)?.label??'Tất cả';
export const normalizeSearch=(value:string)=>value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').trim();
export function priceMatches(price:number,range:PriceRange){
 return range==='all'||(range==='under200'&&price<200000)||(range==='200to500'&&price>=200000&&price<=500000)||(range==='over500'&&price>500000);
}
export function filterProducts(catalog:readonly Product[],filters:StoreFilters):Product[]{
 const terms=normalizeSearch(filters.query).split(/\s+/).filter(Boolean);
 const results=catalog.filter(p=>(filters.category==='all'||p.category===filters.category)&&priceMatches(p.price,filters.price)
 &&terms.every(term=>normalizeSearch(p.name+' '+p.detail+' '+p.tag+' '+categoryLabel(p.category)).includes(term)));
 if(filters.sort==='priceAsc')results.sort((a,b)=>a.price-b.price||a.name.localeCompare(b.name,'vi'));
 if(filters.sort==='priceDesc')results.sort((a,b)=>b.price-a.price||a.name.localeCompare(b.name,'vi'));
 if(filters.sort==='nameAsc')results.sort((a,b)=>a.name.localeCompare(b.name,'vi'));
 return results;
}
export function activeFilterCount(filters:StoreFilters){return Number(!!filters.query.trim())+Number(filters.category!=='all')+Number(filters.price!=='all')+Number(filters.sort!=='default')}

export const productDetails=(product:Product):ProductDetails=>product.details??{description:product.name+' · '+product.detail};
export const labelValue=(value?:string)=>value?.trim()||'Chưa cập nhật';
