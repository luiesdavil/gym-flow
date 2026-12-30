import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import {SPIDER as C,SpiderMark,NavGlyph} from './SpiderTheme';
import {CartIcon} from './Motion';

export type Screen='dashboard'|'calendar'|'shop'|'about'|'profile';
const tabs:{key:Screen;label:string}[]=[
 {key:'dashboard',label:'Tổng quan'},{key:'calendar',label:'Tập luyện'},
 {key:'shop',label:'Sản phẩm'},{key:'about',label:'Giới thiệu'},{key:'profile',label:'Hồ sơ'},
];
type Props={screen:Screen;onNavigate:(screen:Screen)=>void};
const web=Platform.OS==='web';

// One shared selection capsule. The web browser animates transform via CSS;
// Expo moves the same capsule on the native driver, without animating layout.
function Links({screen,onNavigate,mobile=false}:Props&{mobile?:boolean}){
 const index=tabs.findIndex(tab=>tab.key===screen);
 const [trackWidth,setTrackWidth]=useState(0),[reduced,setReduced]=useState(false);
 const position=useRef(new Animated.Value(index)).current;
 useEffect(()=>{
  if(web)return;
  let live=true;
  AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)}).catch(()=>{});
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);
  return()=>{live=false;sub.remove()};
 },[]);
 useEffect(()=>{
  if(web)return;
  if(reduced){position.setValue(index);return}
  const motion=Animated.timing(position,{toValue:index,duration:220,easing:Easing.bezier(.22,.61,.36,1),useNativeDriver:true,isInteraction:false});
  motion.start();return()=>motion.stop();
 },[index,position,reduced]);
 return <View {...(web?{role:'navigation' as const,dataSet:{gfDock:mobile?'mobile':'desktop'}}:{})} accessibilityLabel="Điều hướng chính" style={[n.rail,mobile?n.mobileRail:n.desktopRail]}>
  <View style={n.track} onLayout={web?undefined:e=>setTrackWidth(e.nativeEvent.layout.width)}>
   <Animated.View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" {...(web?{dataSet:{gfDockSelection:String(index)}}:{})} style={[n.selection,!web&&{opacity:trackWidth>0?1:0,transform:[{translateX:position.interpolate({inputRange:[0,4],outputRange:[0,trackWidth*.8]})}]}]}>
    <View style={n.selectionFill} {...(web?{dataSet:{gfDockFill:'true'}}:{})}/>
    <View style={[n.selectionLine,mobile&&{width:21}]}/>
   </Animated.View>
   {tabs.map(tab=>{const active=tab.key===screen;return <Pressable key={tab.key} accessibilityRole="button" accessibilityLabel={tab.label} accessibilityState={{selected:active}} onPress={()=>onNavigate(tab.key)} style={({pressed})=>[n.link,mobile&&n.mobileLink,pressed&&{opacity:.72}]} {...(web?{dataSet:{gfDockTab:active?'active':'idle'},'aria-current':active?'page':undefined}:{})}>
    <NavGlyph type={tab.key} color={active?C.white:C.muted} size={mobile?23:20}/>
    <Text numberOfLines={1} style={[n.label,mobile&&n.mobileLabel,active&&n.labelActive]}>{tab.label}</Text>
   </Pressable>})}
  </View>
 </View>;
}
export function Navigation({screen,onNavigate,wide,name,count,onCart,cartOpen}:Props&{wide:boolean;name:string;count:number;onCart:()=>void;cartOpen:boolean}){
 return <View style={[n.topContainer,!wide&&n.compactContainer]}>
  <View style={n.bar}>
   <View style={[n.brandSide,wide&&n.sideWide]}>
    <Pressable onPress={()=>onNavigate('dashboard')} accessibilityRole="button" accessibilityLabel="GymFlow - về tổng quan" style={({pressed})=>[n.brand,!wide&&n.brandCompact,pressed&&{opacity:.8}]} {...(web?{dataSet:{gfDockIsland:'brand'}}:{})}>
     <View style={n.mark}><SpiderMark size={28} color={C.redLight}/></View><Text style={n.brandText}>GYM<Text style={n.brandAccent}>FLOW</Text></Text>
    </Pressable>
   </View>
   {wide&&<Links screen={screen} onNavigate={onNavigate}/>}
   <View style={[n.actionSide,wide&&n.sideWide]}>
    <View style={[n.actions,!wide&&n.actionsCompact]} {...(web?{dataSet:{gfDockIsland:'actions'}}:{})}>
     <Pressable accessibilityRole="button" accessibilityLabel={'Giỏ hàng, '+count+' sản phẩm'} accessibilityState={{expanded:cartOpen}} style={({pressed})=>[n.action,cartOpen&&n.actionOpen,pressed&&{opacity:.72}]} onPress={onCart}>
      <CartIcon size={22}/>{count>0&&<View accessible={false} style={n.badge}><Text style={n.badgeText}>{count>99?'99+':count}</Text></View>}
     </Pressable>
     <View style={n.divider}/>
     <Pressable accessibilityRole="button" accessibilityLabel={'Hồ sơ cá nhân: '+name} onPress={()=>onNavigate('profile')} style={({pressed})=>[n.avatar,screen==='profile'&&n.avatarActive,pressed&&{opacity:.78}]}>
      <Text style={n.initial}>{name.trim().slice(0,1).toUpperCase()||'G'}</Text>
     </Pressable>
    </View>
   </View>
  </View>
 </View>
}
export function MobileNavigation(props:Props){
 return <View style={n.dockOuter}><Links {...props} mobile/></View>
}
const n=StyleSheet.create({
 topContainer:{paddingTop:18,paddingHorizontal:24,paddingBottom:10,zIndex:10},
 compactContainer:{paddingTop:9,paddingHorizontal:16,paddingBottom:6},
 bar:{width:'100%',maxWidth:1440,alignSelf:'center',flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},
 brandSide:{alignItems:'flex-start',justifyContent:'center',flexShrink:0},actionSide:{alignItems:'flex-end',justifyContent:'center',flexShrink:0},
 sideWide:{width:176},
 brand:{minHeight:57,borderRadius:29,paddingLeft:9,paddingRight:16,paddingVertical:6,flexDirection:'row',alignItems:'center',gap:9,borderWidth:1,borderColor:'#59303D',backgroundColor:'#15151D'},
 brandCompact:{minHeight:51,paddingLeft:7,paddingRight:12,paddingVertical:4,gap:7},
 mark:{width:37,height:37,borderRadius:19,borderWidth:1,borderColor:'#762E42',backgroundColor:'#29121C',alignItems:'center',justifyContent:'center'},
 brandText:{fontSize:20,fontWeight:'900',letterSpacing:-1.2,color:C.white},brandAccent:{color:C.redLight},
 rail:{borderRadius:36,borderWidth:1,borderColor:'#703043',backgroundColor:'#111219',padding:5},
 desktopRail:{flex:1,maxWidth:680,minWidth:0},
 track:{flexDirection:'row',alignItems:'stretch',position:'relative'},
 selection:{width:'20%',position:'absolute',left:0,top:0,bottom:0,padding:1,alignItems:'center',justifyContent:'center'},
 selectionFill:{position:'absolute',top:0,left:1,right:1,bottom:0,borderRadius:27,backgroundColor:'#6A1B30',borderWidth:1,borderColor:'#E45371'},
 selectionLine:{position:'absolute',height:2,width:26,bottom:3,backgroundColor:'#FF8198',borderRadius:2},
 link:{flex:1,minWidth:0,minHeight:50,paddingHorizontal:5,paddingVertical:9,borderRadius:27,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:7},
 label:{fontSize:14,fontWeight:'700',color:C.muted},labelActive:{color:C.white,fontWeight:'800'},
 actions:{flexDirection:'row',alignItems:'center',gap:5,padding:5,borderRadius:30,borderColor:'#47303D',borderWidth:1,backgroundColor:'#15151D'},
 actionsCompact:{padding:3,gap:3},
 action:{height:44,width:44,borderRadius:24,alignItems:'center',justifyContent:'center',backgroundColor:'#22232C',position:'relative',borderWidth:1,borderColor:'#393541'},
 actionOpen:{backgroundColor:'#5D1A2D',borderColor:'#ED4767'},
 divider:{height:23,width:1,backgroundColor:'#3B2F3B'},
 badge:{position:'absolute',top:-3,right:-3,minWidth:18,height:18,paddingHorizontal:3,borderRadius:10,backgroundColor:'#C9183A',borderWidth:1.5,borderColor:C.bg,alignItems:'center',justifyContent:'center'},
 badgeText:{fontSize:10,fontWeight:'900',color:C.white},
 avatar:{height:44,width:44,borderRadius:23,alignItems:'center',justifyContent:'center',borderColor:'#8F3B51',borderWidth:1,backgroundColor:'#361722'},
 avatarActive:{borderColor:C.redLight,backgroundColor:'#5D1A2D'},
 initial:{fontSize:17,fontWeight:'900',color:C.white},
 dockOuter:{paddingHorizontal:16,paddingTop:5,paddingBottom:12,zIndex:10,alignItems:'center'},
 mobileRail:{width:'100%',maxWidth:520,borderRadius:30,padding:5},
 mobileLink:{minHeight:62,paddingHorizontal:1,paddingVertical:8,flexDirection:'column',gap:4},
 mobileLabel:{fontSize:10.5},
});
