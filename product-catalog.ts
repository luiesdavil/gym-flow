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
export type Product={id:string;name:string;detail:string;price:number;category:ProductCategory;tag:string};
export const CATALOG:Product[]=[
 {id:'whey',name:'Whey Protein',detail:'Bột protein · 1 kg',price:790000,category:'whey',tag:'WHEY'},
 {id:'creatine',name:'Creatine Monohydrate',detail:'Bột creatine · 300 g',price:390000,category:'creatine',tag:'CREATINE'},
 {id:'electro',name:'Electrolyte Mix',detail:'Điện giải · 20 gói',price:260000,category:'electrolyte',tag:'HYDRATION'},
 {id:'shaker',name:'GymFlow Shaker',detail:'Bình lắc · 700 ml',price:149000,category:'accessories',tag:'GEAR'}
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
