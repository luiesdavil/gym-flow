import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Image,Platform,Pressable,SafeAreaView,StatusBar,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {SPIDER as C,SpiderMark} from './SpiderTheme';
import {useReducedMotion} from './AuthForm';

type Phase='intro'|'ready'|'swing';
const web=Platform.OS==='web';
const POSTER='/hero-entry/rooftop-v30-13.webp';
const VIDEO='/hero-entry/swing-v30-13.mp4';
const nativePoster=require('./assets/hero-entry-rooftop-v30-13.webp');
const CLIP_SECONDS=2.75;
const WEB_CSS=`
[data-gf-hero-entry]{isolation:isolate}
[data-gf-hero-poster],[data-gf-hero-video]{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
[data-gf-hero-video]{opacity:0;pointer-events:none}
[data-gf-hero-video][data-playing=true]{opacity:1}
[data-gf-hero-top-shade]{background:linear-gradient(180deg,rgba(0,0,0,.42),transparent)!important}
[data-gf-hero-bottom-shade]{background:linear-gradient(0deg,rgba(0,0,0,.38),transparent)!important}
[data-gf-hero-rain]{position:absolute;inset:-180px -30px 0;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='180' viewBox='0 0 160 180'%3E%3Cg stroke='%23a1c0dc' stroke-opacity='.24' stroke-width='.8'%3E%3Cpath d='M12 2l-6 32M85 21l-5 25M137 56l-7 37M46 89l-5 25M104 121l-6 32M22 137l-5 27'/%3E%3C/g%3E%3C/svg%3E");animation:gfRain .65s linear infinite}
[data-gf-hero-phase=swing] [data-gf-hero-rain]{display:none}
[data-gf-hero-phase=intro] [data-gf-hero-scene]{animation:gfHeroArrive 760ms cubic-bezier(.22,.61,.36,1) both}
[data-gf-hero-intro]{animation:gfHeroLogoScreen 760ms ease-in both;pointer-events:none}
[data-gf-hero-zoom]{animation:gfHeroLogoZoom 760ms cubic-bezier(.55,.06,.72,.38) both;will-change:transform,opacity}
[data-gf-hero-welcome],[data-gf-hero-control]{animation:gfHeroReveal 420ms ease-out both}
[data-gf-hero-control]{animation-delay:100ms}
[data-gf-hero-button]{transition:transform 160ms ease,border-color 160ms ease,box-shadow 200ms ease}
[data-gf-hero-button]:hover{transform:scale(1.055);border-color:#ff8ba2!important;box-shadow:0 0 30px #ef23475a}
[data-gf-hero-button]:focus-visible{outline:3px solid #fff;outline-offset:5px}
[data-gf-hero-phase=swing] [data-gf-hero-welcome],[data-gf-hero-phase=swing] [data-gf-hero-control],[data-gf-hero-phase=swing] [data-gf-hero-status],[data-gf-hero-phase=swing] [data-gf-hero-credits]{animation:gfHeroUIOut 230ms ease-in both;pointer-events:none}
[data-gf-hero-credits]{position:absolute;right:14px;bottom:7px;font:10px system-ui;color:#cdbfc6;text-decoration:underline;z-index:2}
@keyframes gfRain{from{transform:translate3d(0,0,0)}to{transform:translate3d(-30px,180px,0)}}
@keyframes gfHeroLogoScreen{0%,42%{opacity:1}100%{opacity:0}}
@keyframes gfHeroLogoZoom{0%{transform:scale(.85);opacity:1}34%{transform:scale(1.22);opacity:1}84%{transform:scale(12);opacity:1}100%{transform:scale(17);opacity:0}}
@keyframes gfHeroArrive{0%{transform:scale(1.13);opacity:.4}100%{transform:scale(1);opacity:1}}
@keyframes gfHeroReveal{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes gfHeroUIOut{from{opacity:1}to{opacity:0;transform:translateY(-16px)}}
@media(max-aspect-ratio:3/4){
 [data-gf-hero-poster],[data-gf-hero-video]{object-position:37% 50%}
 [data-gf-hero-video][data-playing=true]{animation:gfHeroPhoneTrack ${CLIP_SECONDS}s ease-in-out both}
 @keyframes gfHeroPhoneTrack{0%{object-position:37% 50%}45%{object-position:40% 50%}100%{object-position:50% 50%}}
}
@media(max-aspect-ratio:3/4) and (max-height:649px){
 [data-gf-hero-poster],[data-gf-hero-video]{object-position:26% 50%}
 [data-gf-hero-video][data-playing=true]{animation-name:gfHeroSmallTrack}
 @keyframes gfHeroSmallTrack{0%{object-position:26% 50%}45%{object-position:40% 50%}100%{object-position:50% 50%}}
}
@media(prefers-reduced-motion:reduce){[data-gf-hero-entry] *,[data-gf-hero-entry] *::before{animation:none!important;transition:none!important;will-change:auto!important}[data-gf-hero-rain]{display:none}}
`;
/** Mounted only after a successful interactive sign-in; never on a restored session. */
export default function HeroEntry({name,onEnter}:{name:string;onEnter:()=>void}){
 const {width,height}=useWindowDimensions(),reduced=useReducedMotion(),noMotion=reduced||!web,wide=width>=720,short=height<650;
 const [phase,setPhase]=useState<Phase>(noMotion?'ready':'intro'),[minIntro,setMinIntro]=useState(false);
 const [posterLoaded,setPosterLoaded]=useState(false),[playing,setPlaying]=useState(false);
 const finished=useRef(false),pressed=useRef(false),failed=useRef(false),videoRef=useRef<HTMLVideoElement>(null),entryRef=useRef<React.ComponentRef<typeof Pressable>>(null);
 const enterCallback=useRef(onEnter);enterCallback.current=onEnter;
 const data=(key:string,value='true')=>web?{dataSet:{[key]:value}}:{};
 const complete=useCallback(()=>{if(finished.current)return;finished.current=true;enterCallback.current()},[]);
 const mediaFailed=()=>{failed.current=true;if(pressed.current)complete()};
 useEffect(()=>{
  if(phase!=='intro')return;
  if(noMotion){setPhase('ready');return}
  const minimum=setTimeout(()=>setMinIntro(true),760),deadline=setTimeout(()=>setPhase('ready'),1750);
  return()=>{clearTimeout(minimum);clearTimeout(deadline)};
 },[phase,noMotion]);
 useEffect(()=>{if(phase==='intro'&&minIntro&&posterLoaded)setPhase('ready')},[phase,minIntro,posterLoaded]);
 // A failed decoder, stalled fetch, or unavailable media never traps a signed-in user.
 useEffect(()=>{if(phase!=='swing')return;if(noMotion){complete();return}const timer=setTimeout(complete,5200);return()=>clearTimeout(timer)},[phase,noMotion,complete]);
 useEffect(()=>{if(web&&phase==='ready'){const frame=requestAnimationFrame(()=>entryRef.current?.focus());return()=>cancelAnimationFrame(frame)}},[phase]);
 const enter=()=>{
  if(phase!=='ready'||pressed.current)return;
  pressed.current=true;
  const video=videoRef.current;
  if(noMotion||failed.current||!video){complete();return}
  setPhase('swing');
  try{video.play().catch(complete)}catch{complete()}
 };
 const markSize=Math.min(wide?104:short?65:82,height*.22,width*.30),targetSize=markSize+22;
 const displayName=name.trim().slice(0,60)||'HERO';
 const top=wide?height*.46:height*(short?.30:.27);
 return <SafeAreaView style={s.root} {...(web?{dataSet:{gfHeroEntry:'true',gfHeroPhase:phase}}:{})}>
  <StatusBar barStyle="light-content"/>
  {web&&React.createElement('style',null,WEB_CSS)}
  <View pointerEvents="none" {...data('gfHeroScene')} style={StyleSheet.absoluteFill}>
   {web?React.createElement('img',{src:POSTER,alt:'','aria-hidden':true,'data-gf-hero-poster':'true',onLoad:()=>setPosterLoaded(true),onError:()=>setPosterLoaded(true),draggable:false}):<Image source={nativePoster} resizeMode="cover" style={s.roof} accessible={false}/>}
   {web&&!noMotion&&React.createElement('div',{'data-gf-hero-rain':'true','aria-hidden':true})}
   {web&&!noMotion&&React.createElement('video',{ref:videoRef,src:VIDEO,muted:true,playsInline:true,preload:'auto','aria-hidden':true,'data-gf-hero-video':'true','data-playing':playing?'true':'false',onPlaying:()=>{if(pressed.current)setPlaying(true)},onEnded:complete,onError:mediaFailed})}
   <View {...data('gfHeroTopShade')} style={s.topShade}/>
   <View {...data('gfHeroBottomShade')} style={s.bottomShade}/>
  </View>
  {phase!=='intro'&&<>
   <View pointerEvents="none" {...data('gfHeroWelcome')} style={[s.welcome,{top:Math.max(18,height*.085),paddingHorizontal:wide?26:15}]}>
    <Text style={s.kicker}>SPIDER HERO ENTRY / GYMFLOW</Text>
    <Text accessibilityRole="header" style={[s.welcomeTitle,{fontSize:wide?36:short?22:25,lineHeight:wide?42:short?27:30}]}>WELCOME BACK, <Text style={s.welcomeName}>{displayName.toUpperCase()}</Text></Text>
    <View style={s.welcomeLine}/>
   </View>
   <View pointerEvents={phase==='ready'?'auto':'none'} {...data('gfHeroControl')} style={[s.entryZone,{top:Math.round(top-targetSize/2)}]}>
    <Pressable ref={entryRef} accessibilityRole="button" accessibilityLabel="ENTRY – Vào GymFlow" accessibilityHint="Bấm logo để vào trang tổng quan" disabled={phase!=='ready'} accessibilityState={{disabled:phase!=='ready'}} onPress={enter} {...data('gfHeroButton')} style={({pressed:p})=>[s.target,{width:targetSize,height:targetSize,borderRadius:targetSize/2},p&&{opacity:.8}]}>
     <View style={[s.innerRing,{borderRadius:targetSize/2}]}/><SpiderMark size={markSize} color={C.red}/>
     <View pointerEvents="none" style={[s.entryHint,{left:targetSize+8}]}><Text style={s.arrow}>←</Text><Text style={s.entryText}>ENTRY</Text></View>
    </Pressable>
   </View>
   <View pointerEvents="none" {...data('gfHeroStatus')} style={s.status}><View style={s.statusDot}/><Text style={s.statusText}>SPIDERBASE / ACCESS GRANTED</Text></View>
   {web&&phase==='ready'&&React.createElement('a',{href:'/hero-entry/CREDITS.txt',target:'_blank',rel:'noopener noreferrer','data-gf-hero-credits':'true'},'Credits')}
  </>}
  {phase==='intro'&&<View pointerEvents="none" {...data('gfHeroIntro')} style={s.intro}>
   <View {...data('gfHeroZoom')}><SpiderMark size={Math.min(176,height*.28,width*.5)} color={C.red}/></View>
  </View>}
 </SafeAreaView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#08090D',overflow:'hidden',position:'relative'},
 roof:{...StyleSheet.absoluteFill,width:'100%',height:'100%'},
 topShade:{position:'absolute',left:0,right:0,top:0,height:'25%',backgroundColor:'rgba(0,0,0,.23)'},bottomShade:{position:'absolute',left:0,right:0,bottom:0,height:'11%',backgroundColor:'rgba(0,0,0,.23)'},
 welcome:{position:'absolute',left:0,right:0,alignItems:'center',gap:10},kicker:{color:'#FF96AC',fontSize:10,fontWeight:'900',letterSpacing:2,textAlign:'center'},
 welcomeTitle:{fontWeight:'900',letterSpacing:.6,color:C.white,textAlign:'center',textShadowColor:'#000',textShadowOffset:{width:0,height:3},textShadowRadius:12},
 welcomeName:{color:'#FF6683'},welcomeLine:{width:52,height:2,backgroundColor:C.redLight,borderRadius:1},
 entryZone:{position:'absolute',left:0,right:0,alignItems:'center'},target:{alignItems:'center',justifyContent:'center',borderWidth:1.5,borderColor:'#D8506D',backgroundColor:'rgba(10,9,15,.85)',shadowColor:'#EF2347',shadowOpacity:.46,shadowRadius:22,shadowOffset:{width:0,height:0},elevation:15},
 innerRing:{position:'absolute',top:5,bottom:5,left:5,right:5,borderWidth:1,borderColor:'#663047'},entryHint:{position:'absolute',flexDirection:'row',alignItems:'center',gap:4},arrow:{fontSize:24,color:'#FF91A6',fontWeight:'800'},entryText:{color:C.white,fontSize:12,fontWeight:'900',letterSpacing:1.2,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:8},
 status:{position:'absolute',bottom:24,left:0,right:0,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7},statusDot:{width:6,height:6,borderRadius:3,backgroundColor:C.redLight},statusText:{fontSize:10,color:'#F6D7DE',fontWeight:'800',letterSpacing:1.1,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:6},
 intro:{...StyleSheet.absoluteFill,backgroundColor:'#08090D',alignItems:'center',justifyContent:'center'},
});
