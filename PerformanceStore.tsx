import React,{useMemo,useState} from 'react';
import {Modal,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View,useWindowDimensions} from 'react-native';
import Svg,{Circle,Path} from 'react-native-svg';
import {SPIDER as C,ComicBackdrop,glass} from './SpiderTheme';
import {ProductArt} from './ProductArt';
import {ProductShowcase} from './ProductShowcase';
import {SignatureGlyph,SpiderWebAccent} from './SpiderIdentity';
import {CartIcon,motionCard,useActionPulse,EnergyPulse} from './Motion';
import {CATEGORIES,PRICE_RANGES,SORTS,DEFAULT_FILTERS,activeFilterCount,categoryLabel,filterProducts,productDetails,labelValue,type Product,type StoreFilters} from './product-catalog';

type Props={catalog:readonly Product[];filters:StoreFilters;onFilters:(next:StoreFilters)=>void;cart:Record<string,number>;onAdd:(id:string,quantity:number)=>void;money:(n:number)=>string};
function Icon({name,size=20,color=C.muted}:{name:'search'|'filter'|'close'|'arrow'|'check';size?:number;color?:string}){
 return <Svg accessible={false} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
 {name==='search'?<><Circle cx={10.8} cy={10.8} r={6.8}/><Path d="m16 16 4.5 4.5"/></>:name==='filter'?<><Path d="M4 6h16M4 12h16M4 18h16" /><Path strokeWidth={4} d="M9 6h.1M15 12h.1M8 18h.1"/></>:name==='close'?<Path d="m6 6 12 12M18 6 6 18"/>:name==='check'?<Path d="m5 12 4 4 10-10"/>:<Path d="M8 5l7 7-7 7"/>}
 </Svg>
}
function Action({label,onPress,primary=false,disabled=false,accessibilityLabel}:{label:string;onPress:()=>void;primary?:boolean;disabled?:boolean;accessibilityLabel?:string}){
 return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel??label} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[s.button,primary&&s.primary,disabled&&{opacity:.4},pressed&&{opacity:.74}]}>
 <Text style={[s.buttonText,primary&&{color:C.white}]}>{label}</Text></Pressable>
}
function Option({label,selected,onPress,count}:{label:string;selected:boolean;onPress:()=>void;count?:number}){
 return <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{checked:selected}} onPress={onPress} style={({pressed})=>[s.option,selected&&s.optionOn,pressed&&{opacity:.7}]}>
  <View style={[s.radio,selected&&s.radioOn]}>{selected&&<View style={s.radioDot}/>}</View><Text style={[s.optionLabel,selected&&{color:C.white}]}>{label}</Text>{count!==undefined&&<Text style={s.meta}>{count}</Text>}
 </Pressable>
}
function FilterControls({filters,change,catalog,showCategories=false}:{filters:StoreFilters;change:(f:StoreFilters)=>void;catalog:readonly Product[];showCategories?:boolean}){
 return <View style={s.filterBody}>
 {showCategories&&<><Text style={s.filterTitle}>Danh mục</Text><View accessibilityRole="radiogroup" style={s.options}>{CATEGORIES.map(c=><Option key={c.id} label={c.label} selected={filters.category===c.id} count={c.id==='all'?catalog.length:catalog.filter(p=>p.category===c.id).length} onPress={()=>change({...filters,category:c.id})}/>)}</View><View style={s.divider}/></>}
 <Text style={s.filterTitle}>Khoảng giá</Text><View accessibilityRole="radiogroup" style={s.options}>{PRICE_RANGES.map(p=><Option key={p.id} label={p.label} selected={filters.price===p.id} onPress={()=>change({...filters,price:p.id})}/>)}</View>
 <View style={s.divider}/><Text style={s.filterTitle}>Sắp xếp</Text><View accessibilityRole="radiogroup" style={s.options}>{SORTS.map(o=><Option key={o.id} label={o.label} selected={filters.sort===o.id} onPress={()=>change({...filters,sort:o.id})}/>)}</View>
 </View>
}
function StoreModal({visible,onClose,title,children,footer,mobile,maxWidth=520,immersive=false}:{visible:boolean;onClose:()=>void;title:string;children:React.ReactNode;footer?:React.ReactNode;mobile:boolean;maxWidth?:number;immersive?:boolean}){
 const {height,width}=useWindowDimensions();
 return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent accessibilityViewIsModal>
  <View style={[s.overlay,mobile&&s.overlayMobile]}>
   <Pressable accessibilityRole="button" accessibilityLabel={'Đóng '+title} onPress={onClose} style={StyleSheet.absoluteFill}/>
   <View {...glass('modal')} style={[s.modal,{width:mobile?'100%':Math.min(maxWidth,width-26),maxHeight:Math.max(160,height*(immersive?(mobile ? .96 : .91):(mobile ? .92 : .88)))},mobile&&s.mobileSheet]}>
    {mobile&&<View style={s.handle}/>}
    <View style={s.modalHead}><Text style={s.modalTitle}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={onClose} style={s.iconButton}><Icon name="close" color={C.white}/></Pressable></View>
    <ScrollView style={s.modalScroll} contentContainerStyle={s.modalContent} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    {!!footer&&<View style={s.modalFooter}>{footer}</View>}
   </View>
  </View>
 </Modal>
}
function DetailSection({title,open,onToggle,children}:{title:string;open:boolean;onToggle:()=>void;children:React.ReactNode}){
 return <View style={s.detailSection}>
  <Pressable accessibilityRole="button" accessibilityLabel={title} aria-expanded={open} accessibilityState={{expanded:open}} onPress={onToggle} style={({pressed})=>[s.detailSectionHead,pressed&&{opacity:.74}]}>
   <View style={s.sectionMarker}/><Text style={s.sectionTitle}>{title}</Text><View style={{transform:[{rotate:open?'90deg':'0deg'}]}}><Icon name="arrow" color={C.redLight} size={19}/></View>
  </Pressable>
  {open&&<View style={s.detailSectionBody}>{children}</View>}
 </View>
}
function InfoLine({label,value}:{label:string;value?:string}){
 return <View style={s.infoLine}><Text style={[s.meta,{flex:1,minWidth:0}]}>{label}</Text><Text style={[s.infoValue,!value?.trim()&&s.unverifiedValue]}>{labelValue(value)}</Text></View>
}
function DetailField({label,value}:{label:string;value?:string}){
 return <View style={s.detailField}><Text style={s.filterTitle}>{label}</Text><Text style={[s.detailText,!value?.trim()&&{color:C.muted}]}>{labelValue(value)}</Text></View>
}
function Detail({product,quantity,inCart,money,onAdd,onClose,mobile}:{product:Product;quantity:number;inCart:number;money:(n:number)=>string;onAdd:(n:number)=>void;onClose:()=>void;mobile:boolean}){
 const info=productDetails(product),accessory=product.category==='accessories',sample=info.sampleData===true;
 const [n,setN]=useState(quantity);
 const [sections,setSections]=useState<Record<string,boolean>>({description:true,ingredients:true,nutrition:!mobile||sample||!!product.demoListing,specs:true,usage:sample||!!product.demoListing});
 const toggle=(key:string)=>setSections(prev=>({...prev,[key]:!prev[key]}));
 const nutrition=info.nutrition??[{label:'Năng lượng'},{label:'Protein'},{label:'Carbohydrate'},{label:'Chất béo'}];
 const purchase=<View style={s.detailActions}><View style={s.quantity}>
  <Pressable accessibilityRole="button" accessibilityLabel="Giảm số lượng" accessibilityState={{disabled:n<=1}} disabled={n<=1} onPress={()=>setN(v=>Math.max(1,v-1))} style={[s.step,n<=1&&{opacity:.4}]}><Text style={s.stepText}>−</Text></Pressable><Text style={s.qty} accessibilityLabel={'Số lượng '+n}>{n}</Text><Pressable accessibilityRole="button" accessibilityLabel="Tăng số lượng" accessibilityState={{disabled:n>=99}} disabled={n>=99} onPress={()=>setN(v=>Math.min(99,v+1))} style={[s.step,n>=99&&{opacity:.4}]}><Text style={s.stepText}>+</Text></Pressable>
 </View><Pressable accessibilityRole="button" accessibilityLabel={'Thêm '+n+' '+product.name+' vào giỏ'} onPress={()=>{onAdd(n);onClose()}} style={({pressed})=>[s.button,s.primary,{flex:1},pressed&&{opacity:.75}]}><Text style={s.addText}>Thêm vào giỏ · {money(product.price*n)}</Text></Pressable></View>;
 return <StoreModal visible onClose={onClose} title="Chi tiết sản phẩm" mobile={mobile} maxWidth={1030} immersive footer={purchase}>
  {!product.model3d&&<View style={s.gearIntro}><View style={{flex:1,minWidth:0,gap:4}}><Text style={s.gearKicker}>GEAR LAB / PRODUCT SPOTLIGHT</Text><Text style={s.gearCaption}>Hồ sơ trang bị · {categoryLabel(product.category)}</Text></View><SignatureGlyph kind="gear" size={44}/></View>}
  <View style={[s.detailLayout,!mobile&&{flexDirection:'row',alignItems:'flex-start'}]}>
   <View style={[s.detailVisualColumn,!mobile&&{flex:.88}]}>
    {product.model3d?<ProductShowcase product={product} mobile={mobile}/>:<View style={[s.detailArt,{height:mobile?205:310}]}><ComicBackdrop variant="product"/><SpiderWebAccent size={mobile?150:215} opacity={.38}/><ProductArt type={product.id} size={mobile?175:244}/><View style={s.artTag}><Text style={s.artTagText}>{categoryLabel(product.category)}{sample?' · DEMO':''}</Text></View><View style={s.artCorner}><SignatureGlyph kind="gear" size={40}/></View><Text style={s.artCaption}>HÌNH MINH HỌA</Text></View>}
    {!mobile&&<View style={s.detailInfo}><Text style={s.filterTitle}>Thông tin nhanh</Text><InfoLine label="Danh mục" value={categoryLabel(product.category)}/><InfoLine label="Quy cách" value={product.detail}/><InfoLine label="Trong giỏ của bạn" value={String(inCart)}/></View>}
   </View>
   <View style={[s.detailDataColumn,!mobile&&{flex:1.2}]}>
    <View style={s.detailNameBlock}><Text accessibilityRole="header" style={s.detailName}>{product.name}</Text><Text style={s.meta}>{product.detail}</Text><Text style={s.detailPrice}>{money(product.price)}</Text><View style={s.highlightRow}>{(info.highlights??[]).map(h=><View key={h} style={s.highlight}><Text style={s.highlightText}>{h}</Text></View>)}</View></View>
    {mobile&&<View style={s.mobileCartLine}><Text style={s.meta}>Trong giỏ của bạn</Text><Text style={s.infoValue}>{inCart}</Text></View>}
    {product.demoListing&&<View style={[s.labelNote,s.sampleNote]}><Text style={s.sampleTitle}>DEMO · GIÁ MINH HỌA</Text><Text style={s.detailText}>Ảnh mặt trước do người dùng cung cấp. Giá chỉ để xem thử; mô hình 3D không phải bản scan hộp thật.</Text></View>}
    {sample&&<View style={[s.labelNote,s.sampleNote]}><Text style={s.sampleTitle}>DEMO · DỮ LIỆU MINH HỌA</Text><Text style={s.detailText}>Công thức, số liệu và cách dùng dưới đây là giả định để xem thử giao diện. Không phải nhãn thật và không dùng làm hướng dẫn mua hoặc sử dụng sản phẩm.</Text></View>}
    <DetailSection title="Mô tả sản phẩm" open={!!sections.description} onToggle={()=>toggle('description')}><Text style={s.detailText}>{info.description}</Text></DetailSection>
    {!sample&&<View style={s.labelNote}><Text style={s.labelNoteTitle}>{info.labelSource?'Nguồn thông tin sản phẩm':'Thông tin nhãn chưa được xác minh'}</Text><Text style={s.meta}>{info.labelSource??'Danh mục minh họa. Các trường chưa có thông tin thật được đánh dấu Chưa cập nhật.'}</Text></View>}
    {accessory?<DetailSection title="Thông số và chất liệu" open={!!sections.specs} onToggle={()=>toggle('specs')}>{(info.specifications??[{label:'Dung tích'},{label:'Chất liệu'},{label:'Kích thước'}]).map(row=><InfoLine key={row.label} label={row.label} value={row.value}/>)}</DetailSection>:<>
     <DetailSection title="Thành phần" open={!!sections.ingredients} onToggle={()=>toggle('ingredients')}>
      {sample&&<Text style={s.sampleCaption}>Danh sách nguyên liệu mẫu, chưa xác minh.</Text>}
      {info.ingredients?.length?info.ingredients.map((item,i)=><View key={i} style={s.ingredientRow}><View style={s.ingredientDot}/><Text style={s.detailText}>{item}</Text></View>):<><Text style={s.detailText}>Chưa cập nhật danh sách nguyên liệu trên nhãn.</Text><Text style={s.meta}>Thành phần và hàm lượng sẽ được bổ sung khi có nhãn thực tế.</Text></>}
     </DetailSection>
     <DetailSection title="Bảng dinh dưỡng" open={!!sections.nutrition} onToggle={()=>toggle('nutrition')}>
      <InfoLine label="Khẩu phần" value={info.servingSize}/>
      <View style={s.nutritionTable}><View style={s.nutritionHead}><Text style={s.nutritionLabel}>CHỈ TIÊU</Text><Text style={[s.nutritionLabel,{textAlign:'right'}]}>MỖI KHẨU PHẦN</Text></View>
       {nutrition.map(row=><View key={row.label} style={s.nutritionRow}><InfoLine label={row.label} value={row.value}/></View>)}
      </View><Text style={sample?s.sampleCaption:s.meta}>{sample?'Số liệu dinh dưỡng mẫu, không phải nhãn sản phẩm thật.':nutrition.some(row=>row.value?.trim())?'Những chỉ tiêu còn thiếu được ghi Chưa cập nhật.':'Các chỉ tiêu là mẫu trường thông tin; chưa có số liệu từ nhãn sản phẩm.'}</Text>
     </DetailSection>
    </>}
    <DetailSection title={accessory?'Sử dụng và bảo quản':'Cách dùng, hương vị và cảnh báo'} open={!!sections.usage} onToggle={()=>toggle('usage')}>
     {!accessory&&<InfoLine label="Hương vị" value={info.flavor}/>}<DetailField label="Cách dùng" value={info.directions}/>{!accessory&&<DetailField label="Cảnh báo dị ứng" value={info.allergens}/>}<DetailField label="Bảo quản" value={info.storage}/>
     <Text style={sample?s.sampleCaption:s.meta}>{sample?'Thông tin trên chỉ để minh họa bố cục. Với sản phẩm thật, cần xem nhãn thực tế.':'Thực hiện theo hướng dẫn trên nhãn hoặc tài liệu của nhà sản xuất khi có thông tin xác thực.'}</Text>
    </DetailSection>
    <Text style={s.meta}>Sản phẩm minh họa · chưa hỗ trợ thanh toán thật.</Text>
   </View>
  </View>
 </StoreModal>
}
export default function PerformanceStore({catalog,filters,onFilters,cart,onAdd,money}:Props){
 const {width}=useWindowDimensions(),desktop=width>=900,compact=width<360,two=width>=360,cols=desktop?(width>=1180?3:2):two?2:1;
 const [filterOpen,setFilterOpen]=useState(false),[pending,setPending]=useState<StoreFilters>(filters);
 const [detail,setDetail]=useState<Product|null>(null),[notice,setNotice]=useState('');
 const [cartPulse,playCartPulse]=useActionPulse<string>();
 const results=useMemo(()=>filterProducts(catalog,filters),[catalog,filters]),count=activeFilterCount(filters);
 const pendingCount=useMemo(()=>filterProducts(catalog,pending).length,[catalog,pending]);
 const reset=()=>{onFilters({...DEFAULT_FILTERS});setNotice('')};
 const change=(next:StoreFilters)=>{onFilters(next);setNotice('')};
 const filterPanel=()=>{setPending({...filters});setFilterOpen(true)};
 const added=(p:Product,n=1)=>{onAdd(p.id,n);playCartPulse(p.id);setNotice('Đã thêm '+n+' '+p.name+' vào giỏ.')};
 const chips=[...(filters.query.trim()?[{key:'query',label:'Tìm: '+filters.query.trim(),clear:()=>change({...filters,query:''})}]:[]),
 ...(filters.category!=='all'?[{key:'category',label:categoryLabel(filters.category),clear:()=>change({...filters,category:'all'})}]:[]),
 ...(filters.price!=='all'?[{key:'price',label:PRICE_RANGES.find(o=>o.id===filters.price)!.label,clear:()=>change({...filters,price:'all'})}]:[]),
 ...(filters.sort!=='default'?[{key:'sort',label:SORTS.find(o=>o.id===filters.sort)!.label,clear:()=>change({...filters,sort:'default'})}]:[])];
 return <View style={s.root}>
  <View {...glass('hero')} style={[s.hero,desktop&&s.heroWide]}><ComicBackdrop variant="hero"/><SpiderWebAccent size={190} opacity={.3}/>
   <View style={{flex:1,minWidth:0,gap:7}}><View style={s.heroKicker}><View style={s.signal}/><Text style={s.kicker}>PERFORMANCE STORE</Text></View><Text style={[s.heroTitle,!desktop&&{fontSize:26,lineHeight:32}]}>Bổ sung cho buổi tập.</Text><Text style={s.heroText}>Tìm đúng sản phẩm cho mục tiêu của bạn.</Text><Text style={s.demo}>Danh mục minh họa · giỏ hàng demo</Text></View>
   {desktop&&<View style={s.heroArt}><ProductArt type="whey" size={134}/><View style={{marginLeft:-24}}><ProductArt type="shaker" size={110}/></View></View>}
  </View>
  <View {...glass('panel')} style={s.toolbar}>
   <View style={s.searchRow}><View style={s.search}><Icon name="search" color={C.dim}/><TextInput accessibilityLabel="Tìm sản phẩm" placeholder="Tìm whey, sữa protein, creatine…" value={filters.query} onChangeText={query=>change({...filters,query})} placeholderTextColor={C.dim} style={s.searchInput} returnKeyType="search"/>{!!filters.query&&<Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" onPress={()=>change({...filters,query:''})} style={s.searchClear}><Icon name="close" size={18}/></Pressable>}</View>
    {!desktop&&<Pressable accessibilityRole="button" accessibilityLabel="Bộ lọc" onPress={filterPanel} style={({pressed})=>[s.filterButton,count>0&&s.filterButtonOn,pressed&&{opacity:.75}]}><Icon name="filter" color={count?C.redLight:C.text}/>{width>=390&&<Text style={s.filterButtonText}>Bộ lọc</Text>}{count>0&&<Text style={s.filterCount}>{count}</Text>}</Pressable>}
   </View>
   <View style={s.categoryHead}><Text style={s.filterTitle}>Danh mục</Text><Text style={s.meta}>{!desktop?'Vuốt ngang · ':''}{CATEGORIES.length-1} nhóm</Text></View>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.categories}>
    {CATEGORIES.map(c=>{const selected=filters.category===c.id,amount=c.id==='all'?catalog.length:catalog.filter(p=>p.category===c.id).length;return <Pressable key={c.id} accessibilityRole="button" accessibilityLabel={'Danh mục '+c.label} accessibilityState={{selected}} onPress={()=>change({...filters,category:c.id})} style={({pressed})=>[s.category,selected&&s.categoryOn,pressed&&{opacity:.74}]}><Text style={[s.categoryText,selected&&{color:C.white}]}>{c.label}</Text><Text style={[s.categoryNumber,selected&&{color:C.white}]}>{amount}</Text></Pressable>})}
   </ScrollView>
  </View>
  <View style={[s.layout,desktop&&{flexDirection:'row',alignItems:'flex-start'}]}>
   {desktop&&<View {...glass('panel')} style={s.sidebar}><View style={s.sideHead}><Icon name="filter" color={C.redLight}/><Text style={s.sideTitle}>Bộ lọc</Text></View><FilterControls filters={filters} change={change} catalog={catalog}/><Action label="Xóa tất cả" disabled={!count} onPress={reset}/></View>}
   <View style={s.list}><View style={s.resultsHead}><View style={{flex:1,minWidth:0}}><Text style={s.resultsTitle}>{results.length} sản phẩm</Text><Text style={s.meta}>{filters.category==='all'?'Tất cả danh mục':categoryLabel(filters.category)} · {SORTS.find(o=>o.id===filters.sort)?.label}</Text></View>{count>0&&<Action label="Xóa tất cả" onPress={reset}/>}</View>
    {chips.length>0&&<View style={s.chipRow}>{chips.map(chip=><Pressable key={chip.key} accessibilityRole="button" accessibilityLabel={'Bỏ lọc '+chip.label} onPress={chip.clear} style={s.activeChip}><Text style={s.activeChipText} numberOfLines={1}>{chip.label}</Text><Icon name="close" size={14} color={C.redLight}/></Pressable>)}</View>}
    {!!notice&&<View style={s.notice}><Icon name="check" color={C.redLight}/><Text style={s.noticeText} accessibilityLiveRegion="polite">{notice}</Text></View>}
    {results.length===0?<View {...glass('panel')} style={s.empty}><View style={s.emptyIcon}><Icon name="search" size={29} color={C.redLight}/></View><Text style={s.emptyTitle}>{filters.category==='protein'&&!catalog.some(p=>p.category==='protein')?'Chưa có sản phẩm Protein':'Không tìm thấy sản phẩm'}</Text><Text style={s.emptyText}>{filters.category==='protein'&&!catalog.some(p=>p.category==='protein')?'Danh mục này dành cho sữa protein, đồ uống và thực phẩm giàu protein khác.':'Thử từ khóa hoặc khoảng giá khác.'}</Text><Action label="Xem tất cả sản phẩm" onPress={reset} primary/></View>:<View style={s.grid}>{results.map(p=><View key={p.id} {...motionCard('product',true)} style={[s.card,{width:cols===3?'32%':cols===2?'48%':'100%'},!desktop&&{padding:10,gap:9}]}>
     <EnergyPulse event={cartPulse?.target===p.id?cartPulse.event:undefined}/>
     <Pressable accessibilityRole="button" accessibilityLabel={'Xem chi tiết '+p.name} onPress={()=>setDetail(p)} style={({pressed})=>[s.productTap,pressed&&{opacity:.8}]}>
      <View style={[s.art,{height:desktop?174:compact?156:124}]}><ComicBackdrop variant="product"/><ProductArt type={p.id} size={desktop?150:compact?132:108} motion/><View style={s.artTag}><Text style={s.artTagText}>{categoryLabel(p.category)}{p.details?.sampleData||p.demoListing?' · DEMO':''}</Text></View>{p.model3d&&Platform.OS==='web'&&<View style={s.modelBadge}><Text style={s.artTagText}>3D · 360°</Text></View>}</View>
      <View style={s.productCopy}><Text style={[s.productName,!desktop&&{fontSize:15,lineHeight:20}]} numberOfLines={2}>{p.name}</Text><Text style={[s.productDetail,!desktop&&{fontSize:12,lineHeight:17}]} numberOfLines={2}>{p.detail}</Text></View>
     </Pressable>
     <View style={s.priceRow}><Text style={[s.price,!desktop&&{fontSize:16}]}>{money(p.price)}</Text>{(cart[p.id]??0)>0&&<Text style={s.inCart}>{cart[p.id]} trong giỏ</Text>}</View>
     <Pressable accessibilityRole="button" accessibilityLabel={'Thêm '+p.name+' vào giỏ'} onPress={()=>added(p)} style={({pressed})=>[s.add,s.primary,pressed&&{opacity:.7}]}><CartIcon size={17}/><Text style={s.addText}>Thêm vào giỏ</Text></Pressable>
    </View>)}</View>}
   </View>
  </View>
  {filterOpen&&<StoreModal visible title="Bộ lọc" mobile={!desktop} onClose={()=>setFilterOpen(false)} footer={<View style={s.sheetActions}><Action label="Đặt lại" onPress={()=>setPending({...DEFAULT_FILTERS})}/><Pressable accessibilityRole="button" accessibilityLabel={'Áp dụng bộ lọc, '+pendingCount+' sản phẩm'} onPress={()=>{change(pending);setFilterOpen(false)}} style={({pressed})=>[s.button,s.primary,{flex:1},pressed&&{opacity:.75}]}><Text style={s.addText}>Xem {pendingCount} sản phẩm</Text></Pressable></View>}>
   <FilterControls filters={pending} change={setPending} catalog={catalog} showCategories/>
  </StoreModal>}
  {detail&&<Detail key={detail.id} product={detail} quantity={1} inCart={cart[detail.id]??0} money={money} onAdd={n=>added(detail,n)} onClose={()=>setDetail(null)} mobile={!desktop}/>}
 </View>
}

const s=StyleSheet.create({
 modelBadge:{position:'absolute',right:7,bottom:7,zIndex:2,backgroundColor:'#33212D',borderWidth:1,borderColor:'#A44A60',borderRadius:8,paddingHorizontal:7,paddingVertical:4},
 sampleNote:{borderColor:'#A44257',backgroundColor:'#331B27'},sampleTitle:{color:'#FF9DB2',fontSize:13,lineHeight:19,fontWeight:'900',letterSpacing:.4},sampleCaption:{color:'#FF9DB2',fontSize:12,lineHeight:18,fontWeight:'700'},detailField:{gap:4,borderTopWidth:1,borderTopColor:'#38323E',paddingTop:8},
 gearIntro:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:10,padding:10,borderWidth:1,borderColor:'#613749',backgroundColor:'#201720',borderRadius:12},
 gearKicker:{color:C.redLight,fontSize:11,lineHeight:16,fontWeight:'900',letterSpacing:.85},gearCaption:{color:C.muted,fontSize:13,lineHeight:19,fontWeight:'600'},
 detailLayout:{gap:16,minWidth:0},detailVisualColumn:{gap:12,minWidth:0},detailDataColumn:{gap:12,minWidth:0},detailNameBlock:{gap:7},mobileCartLine:{flexDirection:'row',alignItems:'center',gap:10,borderTopWidth:1,borderTopColor:'#3A333F',paddingTop:8},artCorner:{position:'absolute',right:8,bottom:7},artCaption:{position:'absolute',left:10,bottom:9,fontSize:10,color:C.dim,fontWeight:'800',letterSpacing:1},
 highlightRow:{flexDirection:'row',flexWrap:'wrap',gap:6},highlight:{borderWidth:1,borderColor:'#673749',backgroundColor:'#301B26',paddingHorizontal:8,paddingVertical:6,borderRadius:8},highlightText:{color:'#FFC0CE',fontSize:12,fontWeight:'700'},
 labelNote:{padding:11,gap:4,borderWidth:1,borderColor:'#573D49',backgroundColor:'#211B24',borderRadius:11},labelNoteTitle:{color:C.accentLight,fontSize:13,lineHeight:18,fontWeight:'800'},
 detailSection:{borderWidth:1,borderColor:'#3E3541',borderRadius:12,backgroundColor:'#14161D',overflow:'hidden'},detailSectionHead:{flexDirection:'row',alignItems:'center',gap:8,padding:11,minHeight:48},sectionMarker:{width:3,height:19,borderRadius:2,backgroundColor:C.redLight},sectionTitle:{color:C.white,fontSize:15,lineHeight:20,fontWeight:'800',flex:1,minWidth:0},
 detailSectionBody:{padding:12,gap:8,borderTopWidth:1,borderTopColor:'#38323E'},detailText:{color:C.text,fontSize:14,lineHeight:22,flexShrink:1},unverifiedValue:{color:C.muted,fontSize:12},
 ingredientRow:{flexDirection:'row',alignItems:'flex-start',gap:8},ingredientDot:{width:5,height:5,borderRadius:3,backgroundColor:C.redLight,marginTop:8},
 nutritionTable:{borderWidth:1,borderColor:'#3D3945',borderRadius:10,overflow:'hidden'},nutritionHead:{flexDirection:'row',justifyContent:'space-between',gap:6,backgroundColor:'#241C28',padding:9},nutritionLabel:{fontSize:10,letterSpacing:.5,color:C.redLight,fontWeight:'900',flex:1},nutritionRow:{borderTopWidth:1,borderTopColor:'#36323B',paddingHorizontal:9,paddingVertical:8},

 root:{gap:16,minWidth:0},
 hero:{overflow:'hidden',position:'relative',padding:18,borderRadius:22,borderWidth:1,borderColor:'#693446',backgroundColor:'#19151F',gap:12},
 heroWide:{flexDirection:'row',alignItems:'center',paddingHorizontal:26,paddingVertical:18},
 heroKicker:{flexDirection:'row',alignItems:'center',gap:8},signal:{width:7,height:7,borderRadius:4,backgroundColor:C.redLight},kicker:{fontSize:11,fontWeight:'900',letterSpacing:1.5,color:C.redLight},
 heroTitle:{color:C.white,fontSize:34,lineHeight:40,fontWeight:'900',letterSpacing:-.9},heroText:{color:C.muted,fontSize:15,lineHeight:22},demo:{color:C.dim,fontSize:12,lineHeight:17},
 heroArt:{flexDirection:'row',alignItems:'flex-end',paddingRight:14},
 toolbar:{minWidth:0,gap:12,borderWidth:1,borderColor:'#38313D',backgroundColor:'#15171E',borderRadius:19,padding:13},
 searchRow:{flexDirection:'row',gap:9,alignItems:'center'},search:{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',gap:10,borderWidth:1,borderColor:'#3A3B45',backgroundColor:'#0F1117',borderRadius:12,paddingHorizontal:12,minHeight:49},searchInput:{color:C.white,fontSize:15,flex:1,minWidth:0,paddingVertical:11},searchClear:{width:44,height:44,justifyContent:'center',alignItems:'center',marginRight:-8},
 filterButton:{flexDirection:'row',alignItems:'center',gap:6,borderWidth:1,borderColor:'#4B424D',borderRadius:12,minHeight:49,paddingHorizontal:11,backgroundColor:'#20212A'},filterButtonOn:{borderColor:C.redLight,backgroundColor:C.redDark},filterButtonText:{color:C.white,fontSize:14,fontWeight:'800'},filterCount:{color:C.white,minWidth:21,textAlign:'center',fontWeight:'900',fontSize:12,backgroundColor:'#C9183A',borderRadius:9,padding:3},
 categoryHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},categories:{flexDirection:'row',gap:8,paddingBottom:3},
 category:{flexDirection:'row',alignItems:'center',gap:8,minHeight:46,paddingHorizontal:13,borderRadius:12,backgroundColor:'#191C24',borderWidth:1,borderColor:'#3B3B45'},
 categoryOn:{backgroundColor:'#B81837',borderColor:C.redLight},categoryText:{fontSize:14,color:C.text,fontWeight:'800'},categoryNumber:{fontSize:11,color:C.dim,fontWeight:'800',fontVariant:['tabular-nums']},
 layout:{gap:15,minWidth:0},sidebar:{width:238,borderWidth:1,borderColor:'#433541',borderRadius:18,backgroundColor:'#15171E',padding:16,gap:16},sideHead:{flexDirection:'row',alignItems:'center',gap:8},sideTitle:{color:C.white,fontSize:19,fontWeight:'900'},filterBody:{gap:10},filterTitle:{color:C.text,fontSize:14,fontWeight:'800',lineHeight:20},options:{gap:4},option:{minHeight:44,borderWidth:1,borderColor:'transparent',borderRadius:9,backgroundColor:'transparent',flexDirection:'row',alignItems:'center',gap:8,paddingHorizontal:8,paddingVertical:6},optionOn:{borderColor:'#6B3B4E',backgroundColor:'#261B26'},radio:{height:18,width:18,borderRadius:9,borderWidth:1.5,borderColor:'#717480',justifyContent:'center',alignItems:'center'},radioOn:{borderColor:C.redLight},radioDot:{height:8,width:8,borderRadius:4,backgroundColor:C.redLight},optionLabel:{flex:1,color:C.muted,fontSize:13,fontWeight:'600',lineHeight:18},divider:{height:1,backgroundColor:'#34323D',marginVertical:5},
 list:{flex:1,minWidth:0,gap:12},resultsHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},resultsTitle:{fontSize:22,color:C.white,fontWeight:'900',letterSpacing:-.45},meta:{fontSize:12,lineHeight:18,color:C.muted,fontWeight:'500'},
 chipRow:{flexDirection:'row',flexWrap:'wrap',gap:7},activeChip:{flexDirection:'row',alignItems:'center',gap:8,borderWidth:1,borderColor:'#6C3B4C',borderRadius:9,backgroundColor:'#281923',paddingHorizontal:10,minHeight:44,maxWidth:'100%'},activeChipText:{color:C.text,fontSize:13,fontWeight:'700',flexShrink:1},
 notice:{borderWidth:1,borderColor:'#663246',borderRadius:11,backgroundColor:'#251923',padding:10,flexDirection:'row',alignItems:'center',gap:9},noticeText:{color:C.text,fontWeight:'700',fontSize:13,lineHeight:18,flex:1,minWidth:0},
 grid:{flexDirection:'row',flexWrap:'wrap',gap:11,alignItems:'stretch'},card:{minWidth:0,padding:13,borderRadius:17,borderWidth:1,borderColor:'#3B333F',backgroundColor:'#161820',gap:11},productTap:{flex:1,minWidth:0,gap:10},art:{position:'relative',overflow:'hidden',borderRadius:11,borderWidth:1,borderColor:'#3A333F',backgroundColor:'#101117',alignItems:'center',justifyContent:'center'},artTag:{position:'absolute',top:7,left:7,zIndex:2,backgroundColor:'#29202B',borderWidth:1,borderColor:'#684153',borderRadius:8,paddingHorizontal:7,paddingVertical:4},artTagText:{fontSize:11,color:'#FFC0CE',fontWeight:'800'},productCopy:{gap:5,flex:1},productName:{fontSize:17,lineHeight:23,color:C.white,fontWeight:'900',minHeight:25},productDetail:{fontSize:13,lineHeight:19,color:C.muted},priceRow:{gap:3,justifyContent:'flex-end'},price:{fontSize:19,color:C.redLight,lineHeight:24,fontWeight:'900',fontVariant:['tabular-nums']},inCart:{color:C.muted,fontSize:12,fontWeight:'600'},add:{minHeight:46,flexDirection:'row',justifyContent:'center',alignItems:'center',gap:6,paddingHorizontal:8,borderWidth:1,borderRadius:10},addText:{color:C.white,textAlign:'center',fontSize:13,lineHeight:19,fontWeight:'800',flexShrink:1},
 button:{minHeight:46,minWidth:44,alignItems:'center',justifyContent:'center',borderRadius:10,borderWidth:1,borderColor:'#52414D',backgroundColor:'#21232D',paddingHorizontal:12,paddingVertical:8},primary:{backgroundColor:'#BB1837',borderColor:C.redLight},buttonText:{color:C.text,fontSize:14,lineHeight:20,fontWeight:'800',textAlign:'center'},
 empty:{alignItems:'center',gap:12,padding:24,borderRadius:18,borderWidth:1,borderColor:'#413541',backgroundColor:'#15171E'},emptyIcon:{width:62,height:62,borderRadius:17,borderWidth:1,borderColor:'#67384B',backgroundColor:C.redDark,justifyContent:'center',alignItems:'center'},emptyTitle:{fontSize:19,fontWeight:'900',color:C.white,textAlign:'center'},emptyText:{fontSize:14,lineHeight:21,color:C.muted,textAlign:'center'},
 overlay:{flex:1,backgroundColor:'rgba(4,5,9,.74)',justifyContent:'center',alignItems:'center',padding:13},overlayMobile:{justifyContent:'flex-end',alignItems:'stretch',padding:8},
 modal:{backgroundColor:'#161820',borderColor:'#5B3B4A',borderWidth:1,borderRadius:22,overflow:'hidden'},mobileSheet:{borderRadius:22},handle:{height:4,width:40,borderRadius:2,backgroundColor:'#5B5965',alignSelf:'center',marginTop:9},
 modalHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10,paddingHorizontal:16,paddingVertical:11,borderBottomWidth:1,borderBottomColor:'#36323D'},modalTitle:{fontSize:21,fontWeight:'900',color:C.white,flex:1},iconButton:{width:44,height:44,borderRadius:10,borderWidth:1,borderColor:'#51404D',backgroundColor:'#22232B',alignItems:'center',justifyContent:'center'},
 modalScroll:{flexShrink:1},modalContent:{gap:12,padding:16},modalFooter:{padding:13,borderTopWidth:1,borderTopColor:'#39343E',backgroundColor:'#181820'},sheetActions:{flexDirection:'row',alignItems:'center',gap:10},
 detailArt:{height:215,borderRadius:14,backgroundColor:'#0D1016',borderWidth:1,borderColor:'#39343E',overflow:'hidden',position:'relative',alignItems:'center',justifyContent:'center'},detailName:{color:C.white,fontSize:25,lineHeight:31,fontWeight:'900'},detailPrice:{color:C.redLight,fontSize:27,lineHeight:32,fontWeight:'900'},detailInfo:{borderRadius:13,padding:12,gap:8,backgroundColor:'#11131A',borderWidth:1,borderColor:'#37343E'},infoLine:{flexDirection:'row',justifyContent:'space-between',gap:12,alignItems:'flex-start'},infoValue:{fontSize:13,lineHeight:19,color:C.text,fontWeight:'700',flex:1,minWidth:0,textAlign:'right'},
 detailActions:{flexDirection:'row',alignItems:'center',gap:9},quantity:{flexDirection:'row',alignItems:'center',gap:4},step:{height:44,width:44,backgroundColor:'#242630',borderWidth:1,borderColor:'#4A434E',borderRadius:9,alignItems:'center',justifyContent:'center'},stepText:{color:C.white,fontWeight:'900',fontSize:21},qty:{minWidth:21,color:C.white,fontSize:16,fontWeight:'900',textAlign:'center'}
});
