import React,{useEffect,useRef,useState} from 'react';
import {Image,Platform,Pressable,SafeAreaView,StatusBar,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {SPIDER as C,SpiderMark} from './SpiderTheme';
import {useReducedMotion} from './AuthForm';

type Phase='intro'|'ready'|'swing';
const web=Platform.OS==='web';
const WEB_CSS=`
[data-gf-hero-entry]{isolation:isolate}
[data-gf-hero-top-shade]{background:linear-gradient(180deg,rgba(0,0,0,.42),transparent)!important}
[data-gf-hero-bottom-shade]{background:linear-gradient(0deg,rgba(0,0,0,.40),transparent)!important}
[data-gf-hero-scene]{will-change:transform;transform-origin:50% 70%}
[data-gf-hero-phase=intro] [data-gf-hero-scene]{animation:gfHeroArrive 760ms cubic-bezier(.22,.61,.36,1) both}
[data-gf-hero-phase=swing] [data-gf-hero-scene]{animation:gfHeroDive 1050ms cubic-bezier(.52,.04,.76,.46) both}
[data-gf-hero-intro]{animation:gfHeroLogoScreen 760ms ease-in both;pointer-events:none}
[data-gf-hero-zoom]{animation:gfHeroLogoZoom 760ms cubic-bezier(.55,.06,.72,.38) both;will-change:transform,opacity}
[data-gf-hero-welcome],[data-gf-hero-control]{animation:gfHeroReveal 420ms ease-out both}
[data-gf-hero-control]{animation-delay:100ms}
[data-gf-hero-button]{transition:transform 160ms ease,border-color 160ms ease,box-shadow 200ms ease}
[data-gf-hero-button]:hover{transform:scale(1.055);border-color:#ff8ba2!important;box-shadow:0 0 30px #ef23475a}
[data-gf-hero-button]:focus-visible{outline:3px solid #fff;outline-offset:5px}
[data-gf-hero-phase=swing] [data-gf-hero-standing]{animation:gfHeroLeave 220ms ease-in both}
[data-gf-hero-phase=swing] [data-gf-hero-welcome],[data-gf-hero-phase=swing] [data-gf-hero-control],[data-gf-hero-phase=swing] [data-gf-hero-status]{animation:gfHeroUIOut 230ms ease-in both}
[data-gf-hero-swing]{opacity:0;pointer-events:none}
[data-gf-hero-phase=swing] [data-gf-hero-swing]{animation:gfHeroSwing 1050ms cubic-bezier(.22,.60,.38,1) both;will-change:transform,opacity}
[data-gf-hero-tether]{opacity:0;pointer-events:none}
[data-gf-hero-phase=swing] [data-gf-hero-tether]{animation:gfHeroTether 1050ms ease-out both}
[data-gf-hero-tether] path{stroke-dasharray:1600;stroke-dashoffset:1600}
[data-gf-hero-phase=swing] [data-gf-hero-tether] path{animation:gfHeroThread 260ms ease-out forwards}
[data-gf-hero-wipe]{opacity:0;pointer-events:none}
[data-gf-hero-phase=swing] [data-gf-hero-wipe]{animation:gfHeroWipe 1050ms cubic-bezier(.52,.04,.76,.46) both}
@keyframes gfHeroLogoScreen{0%,42%{opacity:1}100%{opacity:0}}
@keyframes gfHeroLogoZoom{0%{transform:scale(.85);opacity:1}34%{transform:scale(1.22);opacity:1}84%{transform:scale(12);opacity:1}100%{transform:scale(17);opacity:0}}
@keyframes gfHeroArrive{0%{transform:scale(1.13);opacity:.4}100%{transform:scale(1);opacity:1}}
@keyframes gfHeroReveal{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes gfHeroDive{0%{transform:scale(1)}100%{transform:scale(1.25) translate3d(-3%,4%,0)}}
@keyframes gfHeroLeave{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-12px) scale(.96)}}
@keyframes gfHeroUIOut{from{opacity:1}to{opacity:0;transform:translateY(-16px)}}
@keyframes gfHeroSwing{0%{opacity:0;transform:translate3d(-26vw,22vh,0) rotate(-17deg) scale(.37)}18%{opacity:1;transform:translate3d(-20vw,2vh,0) rotate(-12deg) scale(.59)}60%{opacity:1;transform:translate3d(0,-6vh,0) rotate(-3deg) scale(1.25)}88%{opacity:1;transform:translate3d(8vw,-2vh,0) rotate(5deg) scale(2.5)}100%{opacity:0;transform:translate3d(13vw,2vh,0) rotate(8deg) scale(3.4)}}
@keyframes gfHeroThread{to{stroke-dashoffset:0}}
@keyframes gfHeroTether{0%{opacity:0}15%,55%{opacity:.8}78%,100%{opacity:0}}
@keyframes gfHeroWipe{0%,65%{opacity:0;transform:scale(.82) rotate(-7deg)}82%{opacity:.38;transform:scale(1.25) rotate(0deg)}100%{opacity:1;transform:scale(2.1) rotate(5deg)}}
@media(prefers-reduced-motion:reduce){[data-gf-hero-entry] *,[data-gf-hero-entry] *::before{animation:none!important;transition:none!important;will-change:auto!important}}
`;
const rooftop=require('./assets/hero-entry-rooftop.webp');
const standing=require('./assets/hero-entry-standing.webp');
const swing=require('./assets/hero-entry-swing.webp');
/** Mounted only after a successful interactive sign-in; never on a restored session. */
export default function HeroEntry({name,onEnter}:{name:string;onEnter:()=>void}){
 const {width,height}=useWindowDimensions(),reduced=useReducedMotion(),noMotion=reduced||!web,wide=width>=720;
 const [phase,setPhase]=useState<Phase>(noMotion?'ready':'intro'),[minIntro,setMinIntro]=useState(false);
 const [loaded,setLoaded]=useState({roof:false,hero:false});const finished=useRef(false),pressed=useRef(false),entryRef=useRef<React.ComponentRef<typeof Pressable>>(null);
 const data=(key:string,value='true')=>web?{dataSet:{[key]:value}}:{};
 const complete=()=>{if(finished.current)return;finished.current=true;onEnter()};
 useEffect(()=>{
  if(phase!=='intro')return;
  if(noMotion){setPhase('ready');return}
  const minimum=setTimeout(()=>setMinIntro(true),760),deadline=setTimeout(()=>setPhase('ready'),1750);
  return()=>{clearTimeout(minimum);clearTimeout(deadline)};
 },[phase,noMotion]);
 useEffect(()=>{if(phase==='intro'&&minIntro&&loaded.roof&&loaded.hero)setPhase('ready')},[phase,minIntro,loaded]);
 useEffect(()=>{if(phase!=='swing')return;if(noMotion){complete();return}const timer=setTimeout(complete,1050);return()=>clearTimeout(timer)},[phase,noMotion]);
 useEffect(()=>{if(web&&phase==='ready'){const frame=requestAnimationFrame(()=>entryRef.current?.focus());return()=>cancelAnimationFrame(frame)}},[phase]);
 const enter=()=>{if(phase!=='ready'||pressed.current)return;pressed.current=true;if(noMotion)complete();else setPhase('swing')};
 const standH=Math.min(height*(wide?.58:.47),width*(wide?.3:.62),480),standW=standH*600/1024;
 const roofEdge=height*.5+Math.max(height,width*900/1600)*.30,standBottom=Math.max(8,height-roofEdge-standH*.025);
 const swingH=Math.min(height*.82,width*1.12,690),swingW=swingH*916/1024;
 const markSize=Math.min(wide?124:103,height*.23,width*.31),targetSize=markSize+24;
 const displayName=name.trim().slice(0,60)||'HERO';
 return <SafeAreaView style={s.root} {...data('gfHeroEntry')} {...(web?{dataSet:{gfHeroEntry:'true',gfHeroPhase:phase}}:{})}>
  <StatusBar barStyle="light-content"/>
  {web&&React.createElement('style',null,WEB_CSS)}
  <View pointerEvents="none" {...data('gfHeroScene')} style={StyleSheet.absoluteFill}>
   <Image source={rooftop} resizeMode="cover" style={s.roof} accessible={false} onLoadEnd={()=>setLoaded(v=>v.roof?v:{...v,roof:true})}/>
   <View {...data('gfHeroTopShade')} style={s.topShade}/>
   <View {...data('gfHeroStanding')} style={{position:'absolute',width:standW,height:standH,left:wide?width*.24-standW/2:width*.75-standW/2,bottom:standBottom}}>
    <Image source={standing} resizeMode="contain" style={s.figure} accessible={false} onLoadEnd={()=>setLoaded(v=>v.hero?v:{...v,hero:true})}/>
   </View>
   <View {...data('gfHeroBottomShade')} style={s.bottomShade}/>
  </View>
  {phase!=='intro'&&<>
   <View pointerEvents="none" {...data('gfHeroWelcome')} style={[s.welcome,{top:Math.max(22,height*.095),paddingHorizontal:wide?26:15}]}>
    <Text style={s.kicker}>SPIDER HERO ENTRY / GYMFLOW</Text>
    <Text accessibilityRole="header" style={[s.welcomeTitle,{fontSize:wide?36:25,lineHeight:wide?42:30}]}>WELCOME BACK, <Text style={s.welcomeName}>{displayName.toUpperCase()}</Text></Text>
    <View style={s.welcomeLine}/>
   </View>
   <View pointerEvents={phase==='ready'?'auto':'none'} {...data('gfHeroControl')} style={[s.entryZone,{top:Math.round(height*.46-targetSize/2)}]}>
    <Pressable ref={entryRef} accessibilityRole="button" accessibilityLabel="ENTRY – Vào GymFlow" accessibilityHint="Bấm logo để vào trang tổng quan" disabled={phase!=='ready'} accessibilityState={{disabled:phase!=='ready'}} onPress={enter} {...data('gfHeroButton')} style={({pressed:p})=>[s.target,{width:targetSize,height:targetSize,borderRadius:targetSize/2},p&&{opacity:.8}]}>
     <View style={[s.innerRing,{borderRadius:targetSize/2}]}/>
     <SpiderMark size={markSize} color={C.red}/>
     <View pointerEvents="none" style={[s.entryHint,{left:targetSize+8}]}><Text style={s.arrow}>←</Text><Text style={s.entryText}>ENTRY</Text></View>
    </Pressable>
   </View>
   <View pointerEvents="none" {...data('gfHeroStatus')} style={s.status}><View style={s.statusDot}/><Text style={s.statusText}>SPIDERBASE / ACCESS GRANTED</Text></View>
  </>}
  {/* Keep the swing artwork mounted but invisible to preload before the user clicks. */}
  <View pointerEvents="none" {...data('gfHeroSwing')} style={{position:'absolute',width:swingW,height:swingH,left:(width-swingW)/2,top:(height-swingH)/2,opacity:web?undefined:0,overflow:'visible'}}>
   <View pointerEvents="none" {...data('gfHeroTether')} style={[StyleSheet.absoluteFill,{overflow:'visible'}]}>
    <Svg width="100%" height="100%" viewBox="0 0 916 1024" preserveAspectRatio="none" style={{overflow:'visible'}}><Path d="M-840 -1250 Q-350 -490 145 61" stroke="#F3DBE2" strokeWidth="2.5" fill="none" strokeLinecap="round"/></Svg>
   </View>
   <Image source={swing} resizeMode="contain" style={s.figure} accessible={false}/>
  </View>
  <View pointerEvents="none" {...data('gfHeroWipe')} style={[s.wipe,!web&&{opacity:0}]}>
   <Svg width="100%" height="100%" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"><Path d="M500 500 L0 0 M500 500 L500 0 M500 500 L1000 0 M500 500 L1000 500 M500 500 L1000 1000 M500 500 L500 1000 M500 500 L0 1000 M500 500 L0 500 M260 260 Q390 340 500 290 Q610 340 740 260 Q660 390 710 500 Q660 610 740 740 Q610 660 500 710 Q390 660 260 740 Q340 610 290 500 Q340 390 260 260 M80 80 Q310 200 500 125 Q690 200 920 80 Q800 310 875 500 Q800 690 920 920 Q690 800 500 875 Q310 800 80 920 Q200 690 125 500 Q200 310 80 80" fill="none" stroke="#B5304B" strokeWidth={2}/></Svg>
  </View>
  {phase==='intro'&&<View pointerEvents="none" {...data('gfHeroIntro')} style={s.intro}>
   <View {...data('gfHeroZoom')}><SpiderMark size={Math.min(176,height*.28,width*.5)} color={C.red}/></View>
  </View>}
 </SafeAreaView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#08090D',overflow:'hidden',position:'relative'},
 roof:{...StyleSheet.absoluteFill,width:'100%',height:'100%'},figure:{width:'100%',height:'100%'},
 topShade:{position:'absolute',left:0,right:0,top:0,height:'27%',backgroundColor:'rgba(0,0,0,.23)'},bottomShade:{position:'absolute',left:0,right:0,bottom:0,height:'11%',backgroundColor:'rgba(0,0,0,.23)'},
 welcome:{position:'absolute',left:0,right:0,alignItems:'center',gap:11},kicker:{color:'#FF96AC',fontSize:10,fontWeight:'900',letterSpacing:2,textAlign:'center'},
 welcomeTitle:{fontWeight:'900',letterSpacing:.6,color:C.white,textAlign:'center',textShadowColor:'#000',textShadowOffset:{width:0,height:3},textShadowRadius:12},
 welcomeName:{color:'#FF6683'},welcomeLine:{width:52,height:2,backgroundColor:C.redLight,borderRadius:1},
 entryZone:{position:'absolute',left:0,right:0,alignItems:'center'},target:{alignItems:'center',justifyContent:'center',borderWidth:1.5,borderColor:'#D8506D',backgroundColor:'rgba(10,9,15,.85)',shadowColor:'#EF2347',shadowOpacity:.46,shadowRadius:22,shadowOffset:{width:0,height:0},elevation:15},
 innerRing:{position:'absolute',top:5,bottom:5,left:5,right:5,borderWidth:1,borderColor:'#663047'},entryHint:{position:'absolute',flexDirection:'row',alignItems:'center',gap:5},arrow:{fontSize:24,color:'#FF91A6',fontWeight:'800'},entryText:{color:C.white,fontSize:13,fontWeight:'900',letterSpacing:1.5,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:8},
 status:{position:'absolute',bottom:22,left:0,right:0,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7},statusDot:{width:6,height:6,borderRadius:3,backgroundColor:C.redLight},statusText:{fontSize:10,color:'#F6D7DE',fontWeight:'800',letterSpacing:1.1,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:6},
 intro:{...StyleSheet.absoluteFill,backgroundColor:'#08090D',alignItems:'center',justifyContent:'center'},wipe:{...StyleSheet.absoluteFill,backgroundColor:'#08090D'},
});
