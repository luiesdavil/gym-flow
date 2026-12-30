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
 const {width,height}=useWindowDimensions(),wide=width>=940,compact=width<480,dense=wide?height<850:height<870;
 const landingLogoSize=Math.max(100,Math.min(320,width*.65,height*.40));
 const storyHeight=Math.max(310,Math.min(height-(dense?32:80),620));
 const logoSize=Math.max(116,Math.min(236,height*(dense?.29:.27)));
 return <SafeAreaView style={s.root}><TechStyles/><StatusBar barStyle="light-content"/>
 <Image accessible={false} importantForAccessibility="no" source={wide?require('./assets/auth-city-desktop.jpg'):require('./assets/auth-city-mobile.jpg')} resizeMode="cover" style={s.city}/>
 <Animated.View pointerEvents="none" style={[s.scrim,{opacity:web?(landingActive?1:0):landingOpacity}]} {...(web?{dataSet:{gfAuthScrim:'landing',gfAuthMotion:moving?'landing-'+phase:undefined}}:{})}/>
 <Animated.View pointerEvents="none" style={[s.scrim,{opacity:web?(formActive?1:0):mix}]} {...(web?{dataSet:{gfAuthScrim:wide?'wide':'mobile',gfAuthMotion:moving?'form-'+phase:undefined}}:{})}/>
 <View style={s.scene}>
 {phase!=='open'&&<Animated.View pointerEvents={landingActive?'auto':'none'} accessibilityElementsHidden={!landingActive} importantForAccessibility={landingActive?'auto':'no-hide-descendants'} aria-hidden={!landingActive} {...motionData('landing')} style={[s.sceneLayer,s.landing,{opacity:web?1:landingOpacity}]}>
  <Animated.View {...motionData('zoom')} style={[s.landingCenter,!web&&{transform:[{scale:landingScale}]}]}>
   <View style={s.landingEmblem}><SpinSpider size={landingLogoSize} paused={moving}/></View>
   <Text style={[s.landingName,{fontSize:Math.min(58,Math.max(34,width*.095))}]}>GYM<Text style={{color:C.red}}>FLOW</Text></Text>
   <Text style={s.landingMotto}>NEVER GIVE UP.</Text>
  </Animated.View>
  <Pressable accessibilityRole="button" accessibilityLabel="Mở đăng nhập / đăng ký" accessibilityHint="Hiển thị menu tài khoản" disabled={!landingActive} onPress={()=>changeScene(true)} {...glass('control')} style={({pressed})=>[s.accountButton,wide&&{top:24,right:32},pressed&&{opacity:.75}]}><NavGlyph type="profile" color={C.white} size={24}/></Pressable>
 </Animated.View>}
 {phase!=='closed'&&<Animated.View pointerEvents={formActive?'auto':'none'} accessibilityElementsHidden={!formActive} importantForAccessibility={formActive?'auto':'no-hide-descendants'} aria-hidden={!formActive} {...motionData('form')} style={[s.sceneLayer,{opacity:web?1:mix}]}>
 <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
 <ScrollView style={{flex:1}} contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'} contentContainerStyle={[s.scroll,wide&&{paddingHorizontal:44,paddingVertical:dense?12:24},compact&&{paddingHorizontal:14,paddingVertical:dense?10:14}]}>
 <View style={[s.content,wide&&s.desktopContent,!wide&&{maxWidth:540}]}>
 {wide?<View style={[s.story,{height:storyHeight}]}>
   <View style={s.brand}><View style={s.brandMark}><SpiderMark size={32} color={C.red}/></View><Text style={s.logotype}>GYM<Text style={{color:C.red}}>FLOW</Text></Text></View>
   <View style={[s.emblem,{marginVertical:dense?5:16,minHeight:logoSize+12}]}><SpinSpider size={logoSize} paused={moving}/></View>
   <View style={s.mottoArea}><Text style={[s.motto,{fontSize:Math.min(dense?58:76,Math.max(44,width*.054)),lineHeight:Math.min(dense?58:73,Math.max(44,width*.053))}]} testID="auth-motto">NEVER<Text style={s.mottoRed}>{'\n'}GIVE UP.</Text></Text>{!dense&&<Text style={s.heroCopy}>Mỗi buổi tập. Một bước tiến.</Text>}</View>
 </View>:<View style={[s.mobileStory,compact&&{paddingHorizontal:4}]}>
   <View style={{flex:1,minWidth:0,gap:8}}><View style={s.brand}><View style={s.mobileMark}><SpiderMark size={25} color={C.red}/></View><Text style={[s.logotype,{fontSize:21}]}>GYM<Text style={{color:C.red}}>FLOW</Text></Text></View><Text style={[s.mobileMotto,compact&&{fontSize:28,lineHeight:31}]}>NEVER <Text style={s.mottoRed}>GIVE UP.</Text></Text></View>
   <View style={[s.mobileEmblem,dense&&{minHeight:74}]}><SpinSpider size={dense?62:compact?78:94} paused={moving}/></View>
 </View>}
 <Animated.View {...motionData(wide?'slide-x':'slide-y')} style={[s.formColumn,wide&&{maxWidth:490},!wide&&{maxWidth:520},!web&&{transform:wide?[{translateX:formOffset}]:[{translateY:formOffset}]}]}><AuthForm onSignedIn={onSignedIn} onGuest={onGuest} onClose={returnToApp?onGuest:()=>changeScene(false)} initialMode={initialMode} allowGuestImport={allowGuestImport} inactive={!formActive} compact={!wide} dense={dense}/></Animated.View>
 </View>
 </ScrollView></KeyboardAvoidingView></Animated.View>}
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
 accountButton:{position:'absolute',top:14,right:16,width:50,height:50,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(12,13,18,.78)',borderColor:'#9A3349',borderWidth:1,zIndex:5},
 scroll:{flexGrow:1,alignItems:'center',justifyContent:'center',paddingHorizontal:24,paddingVertical:28},
 content:{width:'100%',maxWidth:1250,gap:20,alignItems:'center',justifyContent:'center'},
 desktopContent:{flexDirection:'row',alignItems:'center',gap:52},
 story:{flex:1,minWidth:0,justifyContent:'space-between',paddingVertical:8,paddingHorizontal:12},
 brand:{flexDirection:'row',alignItems:'center',gap:12},
 brandMark:{height:50,width:50,borderRadius:16,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#9A3349',backgroundColor:'rgba(18,7,12,.8)'},
 logotype:{color:C.white,fontSize:27,fontWeight:'900',letterSpacing:-1.5},
 emblem:{flex:1,alignItems:'center',justifyContent:'center',minHeight:145,marginVertical:10},
 mottoArea:{gap:13},motto:{fontSize:76,lineHeight:73,fontWeight:'900',letterSpacing:-3.4,color:C.white,textShadowColor:'#000',textShadowRadius:12,textShadowOffset:{width:0,height:3}},mottoRed:{color:C.redLight},heroCopy:{fontSize:18,lineHeight:25,color:C.text,fontWeight:'600',textShadowColor:'#000',textShadowRadius:8,textShadowOffset:{width:0,height:2}},
 mobileStory:{width:'100%',maxWidth:520,paddingVertical:6,paddingHorizontal:10,gap:10,flexDirection:'row',alignItems:'center'},mobileMark:{width:36,height:36,borderRadius:11,backgroundColor:'rgba(18,7,12,.8)',borderWidth:1,borderColor:'#9A3349',alignItems:'center',justifyContent:'center'},mobileMotto:{fontSize:32,lineHeight:36,fontWeight:'900',letterSpacing:-1.1,color:C.white,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:9},mobileEmblem:{width:86,minHeight:92,alignItems:'center',justifyContent:'center'},
 formColumn:{width:'100%',maxWidth:520,flexShrink:0,alignItems:'center'}
});
