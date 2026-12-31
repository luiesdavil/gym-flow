import React,{useEffect,useRef,useState} from 'react';
import {Animated,Easing,Image,Keyboard,KeyboardAvoidingView,Platform,Pressable,SafeAreaView,ScrollView,StatusBar,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import AuthForm,{useReducedMotion} from './AuthForm';
import {SPIDER as C,SpiderMark,SpinSpider,TechStyles,NavGlyph,glass} from './SpiderTheme';
import type {FirebaseUser} from './firebase-auth';

type Props={onSignedIn:(user:FirebaseUser,registered:boolean,importGuest?:boolean)=>void;onGuest:()=>void;initialMode?:'login'|'register';allowGuestImport?:boolean;returnToApp?:boolean};

/** Cinematic composition shared by web and Expo; the mobile form is never behind the artwork. */
export default function AuthScreen({onSignedIn,onGuest,initialMode='login',allowGuestImport=false,returnToApp=false}:Props){
 // Keep only the active scene mounted once the crossfade finishes.
 // AuthForm is unmounted on close, so credentials are never retained.
 type Phase='open'|'closing'|'closed'|'opening';
 const [phase,setPhase]=useState<Phase>('open');
 const phaseRef=useRef<Phase>('open'),mix=useRef(new Animated.Value(1)).current;
 const reduced=useReducedMotion();
 const formActive=phase==='open',landingActive=phase==='closed',web=Platform.OS==='web';
 const moving=phase==='opening'||phase==='closing';
 const motionData=(part:string)=>web&&moving?{dataSet:{gfAuthMotion:part+'-'+phase}}:{};
 const changeScene=(open:boolean)=>{
  if(phaseRef.current!==(open?'closed':'open'))return;
  if(!open)Keyboard.dismiss();
  const next:Phase=reduced?(open?'open':'closed'):(open?'opening':'closing');
  if(reduced)mix.setValue(open?1:0);
  phaseRef.current=next;setPhase(next);
 };
 useEffect(()=>{
  if(phase!=='opening'&&phase!=='closing')return;
  const target=phase==='opening'?1:0;
  const finish=()=>{const next:Phase=target?'open':'closed';phaseRef.current=next;setPhase(next)};
  if(reduced){mix.setValue(target);finish();return}
  // CSS keyframes run on the browser compositor; no JS update per frame.
  if(web){const timer=setTimeout(finish,260);return()=>clearTimeout(timer)}
  const motion=Animated.timing(mix,{toValue:target,duration:260,easing:Easing.bezier(.22,.61,.36,1),useNativeDriver:Platform.OS!=='web',isInteraction:false});
  motion.start(({finished})=>{if(finished)finish()});
  return()=>motion.stop();
 },[phase,reduced,mix,web]);
 const landingOpacity=mix.interpolate({inputRange:[0,1],outputRange:[1,0]});
 const landingScale=mix.interpolate({inputRange:[0,1],outputRange:[1,.97]});
 const formOffset=mix.interpolate({inputRange:[0,1],outputRange:[24,0]});
 const {width,height}=useWindowDimensions(),wide=width>=940,compact=width<480,dense=height<850,short=height<720,veryShort=height<480;
 const landingLogoSize=Math.max(100,Math.min(320,width*.65,height*.40));
 const storyHeight=Math.min(620,Math.max(140,height-(short?20:48)));
 const logoSize=Math.max(72,Math.min(220,height*(short?.25:.29)));
 const formWidth=Math.min(short?430:460,Math.floor(width*.46));
 const mottoSize=Math.min(dense?56:76,Math.max(32,width*.052),Math.max(25,height*.09));
 return <SafeAreaView style={s.root}><TechStyles/><StatusBar barStyle="light-content"/>
 <Image accessible={false} importantForAccessibility="no" source={wide?require('./assets/auth-city-desktop.jpg'):require('./assets/auth-city-mobile.jpg')} resizeMode="cover" style={s.city}/>
 <Animated.View pointerEvents="none" style={[s.scrim,{opacity:web?(landingActive?1:0):landingOpacity}]} {...(web?{dataSet:{gfAuthScrim:'landing',gfAuthMotion:moving?'landing-'+phase:undefined}}:{})}/>
 <Animated.View pointerEvents="none" style={[s.scrim,{opacity:web?(formActive?1:0):mix}]} {...(web?{dataSet:{gfAuthScrim:wide?'wide':'mobile',gfAuthMotion:moving?'form-'+phase:undefined}}:{})}/>
 <View style={s.scene}>
 {phase!=='open'&&<Animated.View pointerEvents={landingActive?'auto':'none'} accessibilityElementsHidden={!landingActive} importantForAccessibility={landingActive?'auto':'no-hide-descendants'} aria-hidden={!landingActive} {...motionData('landing')} style={[s.sceneLayer,s.landing,{opacity:web?1:landingOpacity}]}>
  <Animated.View {...motionData('zoom')} style={[s.landingCenter,!web&&{transform:[{scale:landingScale}]}]}>
   <View testID="auth-landing-emblem" style={s.landingEmblem}><SpinSpider size={landingLogoSize} paused={moving}/></View>
   <Text style={[s.landingName,{fontSize:Math.min(58,Math.max(34,width*.095))}]}>GYM<Text style={{color:C.red}}>FLOW</Text></Text>
   <Text style={s.landingMotto}>NEVER GIVE UP.</Text>
  </Animated.View>
  <Pressable accessibilityRole="button" accessibilityLabel="Mở đăng nhập / đăng ký" accessibilityHint="Hiển thị menu tài khoản" disabled={!landingActive} onPress={()=>changeScene(true)} {...glass('control')} style={({pressed})=>[s.accountButton,wide&&{top:24,right:32},pressed&&{opacity:.75}]}><NavGlyph type="profile" color={C.white} size={24}/></Pressable>
  {returnToApp&&<Pressable accessibilityRole="button" accessibilityLabel="Quay lại trang chính" accessibilityHint="Tiếp tục sử dụng GymFlow với tư cách khách" disabled={!landingActive} onPress={onGuest} {...glass('control')} style={({pressed})=>[s.returnButton,wide&&{bottom:24},pressed&&{opacity:.72}]}><Text accessible={false} style={s.returnIcon}>←</Text></Pressable>}
 </Animated.View>}
 {phase!=='closed'&&<Animated.View pointerEvents={formActive?'auto':'none'} accessibilityElementsHidden={!formActive} importantForAccessibility={formActive?'auto':'no-hide-descendants'} aria-hidden={!formActive} {...motionData('form')} style={[s.sceneLayer,{opacity:web?1:mix}]}>
 <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
 <View style={[s.layout,wide?s.desktopLayout:s.mobileLayout,wide&&{paddingHorizontal:Math.max(24,Math.min(44,width*.033))}]}>
 {wide?<View testID="auth-art-fixed" style={[s.story,{height:storyHeight}]}>
   <View testID="auth-brand-fixed" style={s.brand}><View style={[s.brandMark,short&&{height:44,width:44,borderRadius:13}]}><SpiderMark size={short?28:32} color={C.red}/></View><Text style={[s.logotype,short&&{fontSize:24}]}>GYM<Text style={{color:C.red}}>FLOW</Text></Text></View>
   <View testID="auth-emblem-fixed" style={[s.emblem,{marginVertical:short?4:10,minHeight:logoSize+8}]}><SpinSpider size={logoSize} paused={moving}/></View>
   <View style={s.mottoArea}><Text style={[s.motto,{fontSize:mottoSize,lineHeight:mottoSize*.99}]} testID="auth-motto">NEVER<Text style={s.mottoRed}>{'\n'}GIVE UP.</Text></Text>{!dense&&<Text style={s.heroCopy}>Mỗi buổi tập. Một bước tiến.</Text>}</View>
 </View>:<View testID="auth-art-fixed" style={[s.mobileStory,compact&&{paddingHorizontal:14},short&&{paddingVertical:5},veryShort&&{minHeight:42}]}>
   <View style={{flex:1,minWidth:0,gap:short?3:6}}><View testID="auth-brand-fixed" style={s.brand}><View style={s.mobileMark}><SpiderMark size={22} color={C.red}/></View><Text style={[s.logotype,{fontSize:21}]}>GYM<Text style={{color:C.red}}>FLOW</Text></Text></View>{!veryShort&&<Text style={[s.mobileMotto,{fontSize:short?21:compact?25:29,lineHeight:short?24:compact?28:32}]}>NEVER <Text style={s.mottoRed}>GIVE UP.</Text></Text>}</View>
   <View testID="auth-emblem-fixed" style={[s.mobileEmblem,{width:short?53:72,minHeight:veryShort?36:short?58:78}]}><SpinSpider size={veryShort?32:short?47:compact?65:72} paused={moving}/></View>
 </View>}
 <ScrollView testID="auth-form-scroll" {...(web?{dataSet:{gfAuthFormScroll:'true'}}:{})} style={[s.formScroll,wide?{width:formWidth,flexBasis:formWidth,flexGrow:0,flexShrink:0,height:'100%'}:{flex:1}]} contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={web} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'} contentContainerStyle={[s.formScrollContent,wide&&{paddingHorizontal:5,paddingVertical:short?8:16},!wide&&{paddingHorizontal:compact?12:18,paddingVertical:short?7:12}]}>
 <Animated.View {...motionData(wide?'slide-x':'slide-y')} style={[s.formColumn,!web&&{transform:wide?[{translateX:formOffset}]:[{translateY:formOffset}]}]}><AuthForm onSignedIn={onSignedIn} onGuest={onGuest} onClose={()=>changeScene(false)} initialMode={initialMode} allowGuestImport={allowGuestImport} inactive={!formActive} compact={!wide} dense={dense} short={short}/></Animated.View>
 </ScrollView>
 </View></KeyboardAvoidingView></Animated.View>}
 </View>
 </SafeAreaView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#08090D'},
 city:{position:"absolute",top:0,left:0,right:0,bottom:0,width:'100%',height:'100%'},
 scrim:{position:"absolute",top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,.46)'},
 scene:{flex:1,position:'relative',overflow:'hidden'},sceneLayer:{position:"absolute",top:0,left:0,right:0,bottom:0},
 landing:{alignItems:'center',justifyContent:'center',paddingHorizontal:24},
 landingCenter:{alignItems:'center',justifyContent:'center',gap:14,paddingVertical:16},
 landingEmblem:{alignItems:'center',justifyContent:'center'},
 landingName:{fontWeight:'900',letterSpacing:-1.6,color:C.white,textAlign:'center',textShadowColor:'#000',textShadowOffset:{width:0,height:3},textShadowRadius:13},
 landingMotto:{color:C.white,fontSize:15,fontWeight:'800',letterSpacing:3,textAlign:'center',textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:9},
 returnButton:{position:'absolute',bottom:14,alignSelf:'center',width:48,height:48,borderRadius:14,borderWidth:1,borderColor:'#7D344A',backgroundColor:'rgba(12,13,18,.84)',justifyContent:'center',alignItems:'center',zIndex:5},returnIcon:{color:C.white,fontSize:26,lineHeight:30,fontWeight:'700'},
 accountButton:{position:'absolute',top:14,right:16,width:50,height:50,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(12,13,18,.78)',borderColor:'#9A3349',borderWidth:1,zIndex:5},
 layout:{flex:1,minHeight:0,width:'100%',maxWidth:1340,alignSelf:'center'},
 desktopLayout:{flexDirection:'row',alignItems:'center',gap:28},mobileLayout:{alignItems:'stretch'},
 formScroll:{minHeight:0,minWidth:0},formScrollContent:{flexGrow:1,alignItems:'center',justifyContent:'center'},
 story:{flex:1,minWidth:0,flexShrink:1,justifyContent:'space-between',paddingVertical:3,paddingHorizontal:12},
 brand:{flexDirection:'row',alignItems:'center',gap:12},
 brandMark:{height:50,width:50,borderRadius:16,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#9A3349',backgroundColor:'rgba(18,7,12,.8)'},
 logotype:{color:C.white,fontSize:27,fontWeight:'900',letterSpacing:-1.5},
 emblem:{flex:1,alignItems:'center',justifyContent:'center',minHeight:145,marginVertical:10},
 mottoArea:{gap:13},motto:{fontSize:76,lineHeight:73,fontWeight:'900',letterSpacing:-3.4,color:C.white,textShadowColor:'#000',textShadowRadius:12,textShadowOffset:{width:0,height:3}},mottoRed:{color:C.redLight},heroCopy:{fontSize:18,lineHeight:25,color:C.text,fontWeight:'600',textShadowColor:'#000',textShadowRadius:8,textShadowOffset:{width:0,height:2}},
 mobileStory:{width:'100%',maxWidth:520,alignSelf:'center',flexShrink:0,paddingVertical:7,paddingHorizontal:18,gap:10,flexDirection:'row',alignItems:'center'},mobileMark:{width:36,height:36,borderRadius:11,backgroundColor:'rgba(18,7,12,.8)',borderWidth:1,borderColor:'#9A3349',alignItems:'center',justifyContent:'center'},mobileMotto:{fontSize:32,lineHeight:36,fontWeight:'900',letterSpacing:-1.1,color:C.white,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:9},mobileEmblem:{width:86,minHeight:92,alignItems:'center',justifyContent:'center'},
 formColumn:{width:'100%',maxWidth:450,flexShrink:0,alignItems:'center'}
});
