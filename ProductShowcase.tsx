import React,{useId,useState} from 'react';
import {ActivityIndicator,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import Svg,{Defs,RadialGradient,Stop,Rect,Ellipse,Path,Circle} from 'react-native-svg';
import {ProductModel} from './ProductModel';
import {ProductArt} from './ProductArt';
import {SignatureGlyph,SpiderWebAccent} from './SpiderIdentity';
import {SPIDER as C} from './SpiderTheme';
import type {Product} from './product-catalog';

// The renderer caches URL-level load promises, including failures. Rotate the URL
// only after a failure so Retry actually performs a fresh request, even after reopening.
const nextSource=new Map<string,string>();
let retrySequence=0;
function retrySource(src:string){nextSource.set(src,src+(src.includes('?')?'&':'?')+'retry='+Date.now()+'-'+(++retrySequence))}

// Static studio lighting and a thin orbital floor guide; no paint-loop or moving backdrop.
const StudioBackdrop=React.memo(function StudioBackdrop(){
 const id=useId().replace(/[^a-zA-Z0-9]/g,'');
 return <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible={false} importantForAccessibility="no-hide-descendants">
  <Svg width="100%" height="100%" viewBox="0 0 400 324" preserveAspectRatio="none">
   <Defs>
    <RadialGradient id={id+'studio'} cx="50%" cy="42%" rx="64%" ry="65%"><Stop offset="0" stopColor="#393942"/><Stop offset=".48" stopColor="#22232B"/><Stop offset="1" stopColor="#111218"/></RadialGradient>
    <RadialGradient id={id+'halo'} cx="50%" cy="50%" rx="50%" ry="50%"><Stop offset="0" stopColor="#A72945" stopOpacity=".16"/><Stop offset="1" stopColor="#A72945" stopOpacity="0"/></RadialGradient>
    <RadialGradient id={id+'shadow'} cx="50%" cy="50%" rx="50%" ry="50%"><Stop offset="0" stopColor="#020305" stopOpacity=".9"/><Stop offset="1" stopColor="#020305" stopOpacity="0"/></RadialGradient>
   </Defs>
   <Rect width="400" height="324" fill={'url(#'+id+'studio)'}/>
   <Ellipse cx="200" cy="175" rx="174" ry="132" fill={'url(#'+id+'halo)'}/>
   <Ellipse cx="200" cy="285" rx="110" ry="23" stroke="#625461" strokeOpacity=".65" strokeWidth=".8" fill="none"/>
   <Ellipse cx="200" cy="285" rx="138" ry="30" stroke="#735060" strokeOpacity=".35" strokeDasharray="3 8" strokeWidth="1" fill="none"/>
   <Ellipse cx="200" cy="281" rx="98" ry="17" fill={'url(#'+id+'shadow)'}/>
   <Path d="M97 295Q200 321 303 295" fill="none" stroke="#F04465" strokeOpacity=".75" strokeWidth="1.4" strokeLinecap="round"/>
   <Path d="M17 39V21H35M365 21H383V39M17 285v18h18M365 303h18v-18" fill="none" stroke="#744357" strokeOpacity=".68" strokeWidth="1.2"/>
   <Circle cx="200" cy="314" r="2" fill="#D34A64"/>
  </Svg>
  <SpiderWebAccent size={118} opacity={.14}/>
 </View>
});
function ControlIcon({kind,selected=false}:{kind:'photo'|'cube'|'reset';selected?:boolean}){
 const color=selected?'#FF819A':C.muted;
 return <Svg accessible={false} width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
  {kind==='photo'?<><Rect x={3} y={4} width={18} height={16} rx={3}/><Circle cx={9} cy={9} r={1.5}/><Path d="m4 17 5-5 4 4 3-3 5 5"/></>:kind==='cube'?<Path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>:<Path d="M5 11a7 7 0 1 1 2 5m-2-5V5m0 6h6"/>}
 </Svg>
}
export function ProductShowcase({product,mobile}:{product:Product;mobile:boolean}){
 const [mode,setMode]=useState<'photo'|'loading'|'ready'|'error'>('photo');
 const [resetKey,setResetKey]=useState(0);
 const [source,setSource]=useState(product.model3d??'');
 const active=mode==='loading'||mode==='ready', web=Platform.OS==='web';
 const stageHeight=mobile?248:324;
 return <View style={s.card}>
  <View style={s.heading}>
   <View style={s.headingText}><Text style={s.kicker}>GEAR LAB / 03</Text><Text style={s.title}>Trưng bày sản phẩm</Text></View>
   <View style={s.identity}><SignatureGlyph kind="gear" size={34}/></View>
  </View>
  <View style={[s.stage,{height:stageHeight}]}>
   <StudioBackdrop/>
   {mode!=='ready'&&<View pointerEvents="none" style={s.photo}><ProductArt type={product.id} size={mobile?196:257}/></View>}
   {active&&product.model3d&&web&&<ProductModel src={source} resetKey={resetKey} onReady={()=>setMode('ready')} onError={()=>{retrySource(product.model3d!);setMode('error')}}/>}
   <View pointerEvents="none" style={s.badge}><View style={s.badgeDot}/><Text style={s.badgeText}>{active?'3D · 360°':'ẢNH GỐC'}</Text></View>
   {mode==='loading'&&<View pointerEvents="none" style={s.status}><ActivityIndicator size="small" color={C.redLight}/><Text style={s.statusText}>Đang tải mô hình…</Text></View>}
  </View>
  <View style={s.footer}>
   {web&&<View style={s.controlRow}>
    <View style={s.segment}>
     <Pressable accessibilityRole="button" accessibilityLabel="Ảnh 2D" accessibilityState={{selected:!active}} onPress={()=>setMode('photo')} style={({pressed})=>[s.button,!active&&s.selected,pressed&&s.pressed]}><ControlIcon kind="photo" selected={!active}/><Text style={[s.buttonText,!active&&s.selectedText]}>Ảnh 2D</Text></Pressable>
     <Pressable accessibilityRole="button" accessibilityLabel="Xem 3D · 360°" accessibilityState={{selected:active}} onPress={()=>{if(!active&&product.model3d){setSource(nextSource.get(product.model3d)??product.model3d);setResetKey(0);setMode('loading')}}} style={({pressed})=>[s.button,active&&s.selected,pressed&&s.pressed]}><ControlIcon kind="cube" selected={active}/><Text style={[s.buttonText,active&&s.selectedText]}>Xem 3D</Text></Pressable>
    </View>
    {mode==='ready'&&<Pressable accessibilityRole="button" accessibilityLabel="Đặt lại góc nhìn 3D" onPress={()=>setResetKey(n=>n+1)} style={({pressed})=>[s.reset,pressed&&s.pressed]}><ControlIcon kind="reset" selected/></Pressable>}
   </View>}
   <Text accessibilityLiveRegion={mode==='error'?'polite':'none'} style={[s.note,mode==='error'&&s.error]}>{mode==='error'?'Không thể tải 3D trên thiết bị này. Bấm Xem 3D để thử lại.':active?'Kéo để xoay · Cuộn hoặc chụm để zoom':web?'Bấm Xem 3D để khám phá hộp từ mọi góc nhìn.':'Ảnh sản phẩm · tính năng 3D có trên bản web.'}</Text>
   <View style={s.caption}><View style={s.captionLine}/><Text style={s.disclaimer}>Mô hình minh họa · mặt sau chưa có nhãn thật</Text></View>
  </View>
 </View>
}
const s=StyleSheet.create({
 card:{borderWidth:1,borderColor:'#443943',backgroundColor:'#171920',borderRadius:19,overflow:'hidden'},
 heading:{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:13,paddingVertical:11,backgroundColor:'#191B22'},
 headingText:{flex:1,minWidth:0,gap:3},
 kicker:{color:'#F87892',fontWeight:'900',fontSize:10,lineHeight:14,letterSpacing:1.35},
 title:{color:C.white,fontWeight:'800',fontSize:17,lineHeight:23,letterSpacing:-.25},
 identity:{width:42,height:42,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#523945',borderRadius:12,backgroundColor:'#241D27'},
 stage:{backgroundColor:'#15161D',overflow:'hidden',position:'relative',justifyContent:'center',alignItems:'center',borderTopWidth:1,borderTopColor:'#34313B',borderBottomWidth:1,borderBottomColor:'#34313B'},
 photo:{position:'relative',zIndex:1},
 badge:{position:'absolute',top:11,left:12,zIndex:3,flexDirection:'row',alignItems:'center',gap:5,backgroundColor:'#1B1C24',borderWidth:1,borderColor:'#4B424D',borderRadius:20,paddingVertical:5,paddingHorizontal:9},
 badgeDot:{width:5,height:5,borderRadius:3,backgroundColor:'#F15A77'},
 badgeText:{fontSize:10,color:'#E3C3CD',fontWeight:'800',letterSpacing:.5},
 status:{position:'absolute',zIndex:4,bottom:12,left:10,right:10,backgroundColor:'#211923',borderRadius:10,padding:9,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},
 statusText:{color:C.white,fontSize:12,fontWeight:'700'},
 footer:{padding:11,gap:9},controlRow:{flexDirection:'row',alignItems:'center',gap:8},
 segment:{flex:1,minWidth:0,flexDirection:'row',gap:4,padding:3,backgroundColor:'#101118',borderWidth:1,borderColor:'#37343E',borderRadius:12},
 button:{minHeight:44,flex:1,minWidth:0,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:5,borderWidth:1,borderColor:'transparent',borderRadius:9,paddingHorizontal:3},
 selected:{borderColor:'#8B4256',backgroundColor:'#3C2431'},
 buttonText:{fontSize:12,fontWeight:'700',textAlign:'center',color:C.muted,flexShrink:1},
 selectedText:{color:'#FFE4EB',fontWeight:'900'},
 reset:{width:46,height:46,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#61434F',backgroundColor:'#251E28',borderRadius:11},
 pressed:{opacity:.72},note:{fontSize:12,lineHeight:17,color:C.text},error:{color:'#FFA9B8'},
 caption:{flexDirection:'row',alignItems:'flex-start',gap:7},
 captionLine:{width:3,height:13,borderRadius:2,backgroundColor:'#A64D65',marginTop:2},
 disclaimer:{fontSize:11,lineHeight:16,color:C.muted,flex:1}
});
