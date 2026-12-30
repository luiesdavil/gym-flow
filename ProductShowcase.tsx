import React,{useState} from 'react';
import {ActivityIndicator,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import {ProductModel} from './ProductModel';
import {ProductArt} from './ProductArt';
import {SignatureGlyph,SpiderWebAccent} from './SpiderIdentity';
import {SPIDER as C,ComicBackdrop} from './SpiderTheme';
import type {Product} from './product-catalog';

// The renderer caches URL-level load promises, including failures. Rotate the URL
// only after a failure so Retry actually performs a fresh request, even after reopening.
const nextSource=new Map<string,string>();
let retrySequence=0;
function retrySource(src:string){nextSource.set(src,src+(src.includes('?')?'&':'?')+'retry='+Date.now()+'-'+(++retrySequence))}
export function ProductShowcase({product,mobile}:{product:Product;mobile:boolean}){
 const [mode,setMode]=useState<'photo'|'loading'|'ready'|'error'>('photo');
 const [resetKey,setResetKey]=useState(0);
 const [source,setSource]=useState(product.model3d??'');
 const active=mode==='loading'||mode==='ready', web=Platform.OS==='web';
 return <View style={s.root}>
  <View style={s.heading}><View style={{flex:1}}><Text style={s.kicker}>SPIDER GEAR / 3D SHOWCASE</Text><Text style={s.title}>Product inspection</Text></View><SignatureGlyph kind="gear" size={38}/></View>
  <View style={[s.stage,{height:mobile?238:320}]}>
   <ComicBackdrop variant="product"/><SpiderWebAccent size={mobile?150:220} opacity={.3}/>
   <View pointerEvents="none" style={s.redGlow}/><View pointerEvents="none" style={s.platform}/>
   {mode!=='ready'&&<View pointerEvents="none" style={s.photo}><ProductArt type={product.id} size={mobile?184:226}/></View>}
   {active&&product.model3d&&web&&<ProductModel src={source} resetKey={resetKey} onReady={()=>setMode('ready')} onError={()=>{retrySource(product.model3d!);setMode('error')}}/>}
   <View pointerEvents="none" style={s.badge}><Text style={s.badgeText}>{active?'3D · 360°':'ẢNH SẢN PHẨM'}</Text></View>
   {mode==='loading'&&<View pointerEvents="none" style={s.status}><ActivityIndicator size="small" color={C.redLight}/><Text style={s.statusText}>Đang tải mô hình…</Text></View>}
  </View>
  {web&&<View style={s.controls}>
   <Pressable accessibilityRole="button" accessibilityState={{selected:!active}} onPress={()=>setMode('photo')} style={[s.button,!active&&s.selected]}><Text style={s.buttonText}>Ảnh 2D</Text></Pressable>
   <Pressable accessibilityRole="button" accessibilityState={{selected:active}} onPress={()=>{if(!active&&product.model3d){setSource(nextSource.get(product.model3d)??product.model3d);setResetKey(0);setMode('loading')}}} style={[s.button,active&&s.selected]}><Text style={s.buttonText}>Xem 3D · 360°</Text></Pressable>
   {mode==='ready'&&<Pressable accessibilityRole="button" accessibilityLabel="Đặt lại góc nhìn 3D" onPress={()=>setResetKey(n=>n+1)} style={s.reset}><Text style={s.buttonText}>↻</Text></Pressable>}
  </View>}
  {mode==='error'?<Text accessibilityLiveRegion="polite" style={s.note}>Không thể tải 3D trên thiết bị này. Bạn vẫn có ảnh 2D; bấm Xem 3D để thử lại.</Text>:active?<Text style={s.note}>Kéo để xoay · Cuộn hoặc chụm để zoom · Phím mũi tên để điều khiển</Text>:<Text style={s.note}>{web?'Bấm Xem 3D để tải mô hình khi cần.':'Ảnh sản phẩm · tính năng 3D có trên bản web.'}</Text>}
  <Text style={s.disclaimer}>Mô hình mô phỏng từ ảnh mặt trước. Mặt sau chưa có nhãn thật.</Text>
 </View>
}
const s=StyleSheet.create({
 root:{gap:9},heading:{flexDirection:'row',alignItems:'center',gap:8},kicker:{color:C.redLight,fontWeight:'900',fontSize:10,letterSpacing:1},title:{color:C.white,fontWeight:'900',fontSize:17,lineHeight:24},stage:{borderRadius:15,borderWidth:1,borderColor:'#69384B',backgroundColor:'#101117',overflow:'hidden',position:'relative',justifyContent:'center',alignItems:'center'},
 redGlow:{position:'absolute',width:'70%',height:'61%',borderRadius:150,backgroundColor:'#34131F',opacity:.7},platform:{position:'absolute',width:'72%',height:28,borderRadius:50,borderWidth:2,borderColor:'#F23D59',backgroundColor:'#381722',bottom:18,opacity:.75},photo:{position:'relative',zIndex:1,marginBottom:19},
 badge:{position:'absolute',top:9,left:9,zIndex:3,backgroundColor:'#2B1925',borderWidth:1,borderColor:'#7C4053',borderRadius:8,paddingVertical:4,paddingHorizontal:8},badgeText:{fontSize:10,color:'#FFC0CE',fontWeight:'900',letterSpacing:.4},
 status:{position:'absolute',zIndex:4,bottom:12,left:10,right:10,backgroundColor:'#211923',borderRadius:8,padding:9,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},statusText:{color:C.white,fontSize:12,fontWeight:'700'},controls:{flexDirection:'row',gap:7},button:{minHeight:44,flex:1,minWidth:0,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#4F3D4C',backgroundColor:'#20212A',borderRadius:10,padding:6},selected:{borderColor:'#EF4563',backgroundColor:'#85243D'},buttonText:{fontSize:13,fontWeight:'800',textAlign:'center',color:C.white},reset:{width:44,height:44,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#7C4053',backgroundColor:'#2B1925',borderRadius:10},
 note:{fontSize:12,lineHeight:17,color:C.muted},disclaimer:{fontSize:11,lineHeight:16,color:'#FF9DB2',fontWeight:'700'}
});
