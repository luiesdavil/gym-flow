import React,{createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,StyleSheet,Text,View,useWindowDimensions} from 'react-native';

// Web reveal follows the real scroll viewport, including nested scroll containers.
function WebReveal({children,delay=0,width}:{children:ReactNode;delay?:number;width?:string|number}){
 const node=useRef<HTMLDivElement|null>(null);
 const [reduced]=useState(()=>typeof window!=='undefined'&&typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);const [shown,setShown]=useState(reduced);
 useEffect(()=>{const element=node.current;if(!element)return;
  if(typeof IntersectionObserver==='undefined'||reduced){setShown(true);return}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setShown(true);observer.disconnect()}},{threshold:0.08,rootMargin:'0px 0px -10px 0px'});
  observer.observe(element);return()=>observer.disconnect();
 },[]);
 return React.createElement('div',{ref:node,onFocusCapture:()=>setShown(true),'data-reveal':shown?'visible':'waiting',style:{width:width??'100%',minWidth:0,boxSizing:'border-box',opacity:shown?1:0,transform:shown?'translateY(0) scale(1)':'translateY(24px) scale(.985)',transition:reduced?'none':'opacity 520ms cubic-bezier(.22,.61,.36,1), transform 600ms cubic-bezier(.22,.61,.36,1)',transitionDelay:shown?`${delay}ms`:'0ms',willChange:shown?'auto':'opacity, transform'}},children);
}
// Native Expo uses measurement on scroll and only animates a section once.
export const RevealScrollContext=createContext(0);
function NativeReveal({children,delay=0,width}:{children:ReactNode;delay?:number;width?:string|number}){
 const tick=useContext(RevealScrollContext),{height}=useWindowDimensions(),target=useRef<React.ComponentRef<typeof View>>(null);
 const value=useRef(new Animated.Value(0)).current;const appeared=useRef(false);
 const show=()=>{if(appeared.current)return;appeared.current=true;AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(reduced){value.setValue(1);return}Animated.timing(value,{toValue:1,duration:500,delay,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start()}).catch(()=>value.setValue(1))};
 const measure=()=>{if(appeared.current)return;target.current?.measureInWindow((_x,y,_w,h)=>{if(h>0&&y<height-8&&y+h>0)show()})};
 useEffect(()=>{measure()},[tick,height]);
 return <View ref={target} collapsable={false} onLayout={measure} style={{width:(width??'100%') as any,minWidth:0}}><Animated.View style={{opacity:value,transform:[{translateY:value.interpolate({inputRange:[0,1],outputRange:[24,0]})}]}}>{children}</Animated.View></View>;
}
export function Reveal(props:{children:ReactNode;delay?:number;width?:string|number}){
 return Platform.OS==='web'?<WebReveal {...props}/>:<NativeReveal {...props}/>;
}

const chrome='linear-gradient(132deg, #FFFFFF 0%, #B4BCCB 17%, #F2F4F8 29%, #747B8C 44%, #DDE3ED 60%, #FFFFFF 72%, #8B94A8 94%)';
const edge='linear-gradient(180deg, #FF5369 0%, #952336 31%, #133C76 58%, #BBC1D0 100%)';
// A single extruded L mesh: two polygonal faces plus six planar side faces.
const points:[number,number][]=[[0,0],[36,0],[36,94],[105,94],[105,136],[0,136]];
function WebChromeL({size}:{size:number}){
 const scale=size/180,w=105*scale,h=136*scale,depth=30*scale;
 const polygon='polygon(0 0, 34.2857% 0, 34.2857% 69.1176%, 100% 69.1176%, 100% 100%, 0 100%)';
 const base:React.CSSProperties={position:'absolute',width:w,height:h,left:0,top:0,clipPath:polygon,background:chrome,boxShadow:'inset 0 0 12px #fff'};
 const sideFaces=points.map((a,i)=>{const b=points[(i+1)%points.length],dx=(b[0]-a[0])*scale,dy=(b[1]-a[1])*scale,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
 return React.createElement('div',{key:'edge-'+i,style:{position:'absolute',width:len,height:depth,left:(a[0]+b[0])*scale/2,top:(a[1]+b[1])*scale/2,transform:`translate(-50%, -50%) rotateZ(${angle}deg) rotateX(90deg)`,transformStyle:'preserve-3d',background:edge,boxShadow:'inset 0 1px 0 #FFDDE2,inset 0 -1px 0 #111'}})});
 return React.createElement('div',{role:'img','aria-label':'Chữ L chrome xoay 3D',style:{width:size,height:size,perspective:700,position:'relative',display:'grid',placeItems:'center'}},
 React.createElement('style',null,`@keyframes gymflowRotateL {from{transform:rotateX(-10deg) rotateY(0deg) rotateZ(-8deg)}to{transform:rotateX(-10deg) rotateY(360deg) rotateZ(-8deg)}} @media (prefers-reduced-motion: reduce){.gymflow-chrome-l{animation:none!important;transform:rotateX(-10deg) rotateY(25deg) rotateZ(-8deg)!important} [data-reveal]{transition:none!important}} `),
 React.createElement('div',{className:'gymflow-chrome-l',style:{position:'relative',width:w,height:h,transformStyle:'preserve-3d',animation:'gymflowRotateL 5.8s linear infinite',willChange:'transform'}},
 React.createElement('div',{style:{...base,transform:`translateZ(${depth/2}px)`,background:'linear-gradient(132deg,#FFF 0%,#B4BCCB 17%,#F8F8FA 29%,#777F92 44%,#CDD5E1 60%,#FFF 72%,#8B94A8 94%)'}}),
 React.createElement('div',{style:{...base,transform:`translateZ(${-depth/2}px)`,background:'linear-gradient(135deg,#9BA4B7,#fff 44%,#737A8A 55%,#D5D9E1)'}}),
 ...sideFaces));
}
function NativeChromeL({size}:{size:number}){
 const angle=useRef(new Animated.Value(0)).current;
 useEffect(()=>{let active=true;let loop:Animated.CompositeAnimation|undefined;AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(!active)return;if(reduced){angle.setValue(.08);return}loop=Animated.loop(Animated.timing(angle,{toValue:1,duration:5800,easing:Easing.linear,useNativeDriver:true}));loop.start()}).catch(()=>{});return()=>{active=false;loop?.stop()}},[angle]);
 return <View accessible accessibilityLabel="Chữ L chrome xoay 3D" style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}><Animated.View style={{width:size*.63,height:size*.79,transform:[{perspective:700},{rotateX:'-10deg'},{rotateY:angle.interpolate({inputRange:[0,1],outputRange:['0deg','360deg']})},{rotateZ:'-8deg'}]}}>
 {Array.from({length:6},(_,i)=><View key={i} style={[local.lShape,{width:size*.63,height:size*.79,left:i*2.2,top:i*1.7}]}><View style={[local.vertical,{width:'34%',backgroundColor:i===5?'#E3E8F1':'#9B3444'}]}/><View style={[local.horizontal,{height:'31%',backgroundColor:i===5?'#C6CBD7':'#9B3444'}]}/></View>)}
 </Animated.View></View>;
}
export function ChromeL({size=180}:{size?:number}){return Platform.OS==='web'?<WebChromeL size={size}/>:<NativeChromeL size={size}/>}
const local=StyleSheet.create({lShape:{position:'absolute'},vertical:{position:'absolute',height:'100%',top:0,left:0,borderWidth:1,borderColor:'#E6E9F0'},horizontal:{position:'absolute',width:'100%',bottom:0,left:0,borderWidth:1,borderColor:'#CCD1DB'}});
export function CartIcon({size=24}:{size?:number}){
 if(Platform.OS==='web')return React.createElement('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor',style:{color:'#F8F8FB',display:'block'},strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
  React.createElement('path',{d:'M2.5 4h3l2.1 10.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6.2'}),React.createElement('circle',{cx:9.7,cy:20,r:1.65}),React.createElement('circle',{cx:18.3,cy:20,r:1.65}));
 return <View accessible={false} style={{width:size,height:size,position:'relative'}}><View style={{position:'absolute',left:size*.08,top:size*.15,width:size*.2,height:2,backgroundColor:'#fff',borderRadius:1}}/><View style={{position:'absolute',left:size*.28,top:size*.3,width:size*.64,height:size*.37,borderColor:'#fff',borderWidth:1.8,borderTopLeftRadius:2,borderBottomLeftRadius:5,borderBottomRightRadius:5,transform:[{skewX:'-8deg'}]}}/><View style={{position:'absolute',top:size*.17,left:size*.2,width:2,height:size*.48,backgroundColor:'#fff',transform:[{rotate:'-12deg'}]}}/>{[.42,.78].map(x=><View key={x} style={{position:'absolute',left:size*x-size*.075,bottom:size*.04,width:size*.15,height:size*.15,borderRadius:size*.1,borderColor:'#fff',borderWidth:1.5}}/>)}</View>;
}
