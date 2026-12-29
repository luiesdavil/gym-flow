import React,{createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {AccessibilityInfo,Animated,Easing,Platform,StyleSheet,Text,View,useWindowDimensions,type StyleProp,type ViewStyle} from 'react-native';

// Web reveal follows the real scroll viewport, including nested scroll containers.
function WebReveal({children,delay=0,width}:{children:ReactNode;delay?:number;width?:string|number}){
 const node=useRef<HTMLDivElement|null>(null);
 const [reduced]=useState(()=>typeof window!=='undefined'&&typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);const [shown,setShown]=useState(reduced);
 useEffect(()=>{const element=node.current;if(!element)return;
  if(typeof IntersectionObserver==='undefined'||reduced){setShown(true);return}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setShown(true);observer.disconnect()}},{threshold:0.08,rootMargin:'0px 0px -10px 0px'});
  observer.observe(element);return()=>observer.disconnect();
 },[]);
 return React.createElement('div',{ref:node,onFocusCapture:()=>setShown(true),'data-reveal':shown?'visible':'waiting',style:{width:width??'100%',minWidth:0,boxSizing:'border-box',opacity:shown?1:0,transform:shown?'translateY(0)':'translateY(8px)',transition:reduced?'none':'opacity 180ms ease-out, transform 220ms ease-out',transitionDelay:shown?`${delay}ms`:'0ms'}},children);
}
// Native Expo uses measurement on scroll and only animates a section once.
export const RevealScrollContext=createContext(0);
function NativeReveal({children,delay=0,width}:{children:ReactNode;delay?:number;width?:string|number}){
 const tick=useContext(RevealScrollContext),{height}=useWindowDimensions(),target=useRef<React.ComponentRef<typeof View>>(null);
 const value=useRef(new Animated.Value(0)).current;const appeared=useRef(false);
 const show=()=>{if(appeared.current)return;appeared.current=true;AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(reduced){value.setValue(1);return}Animated.timing(value,{toValue:1,duration:280,delay,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start()}).catch(()=>value.setValue(1))};
 const measure=()=>{if(appeared.current)return;target.current?.measureInWindow((_x,y,_w,h)=>{if(h>0&&y<height-8&&y+h>0)show()})};
 useEffect(()=>{measure()},[tick,height]);
 return <View ref={target} collapsable={false} onLayout={measure} style={{width:(width??'100%') as any,minWidth:0}}><Animated.View style={{opacity:value,transform:[{translateY:value.interpolate({inputRange:[0,1],outputRange:[12,0]})}]}}>{children}</Animated.View></View>;
}
export function Reveal(props:{children:ReactNode;delay?:number;width?:string|number}){
 return Platform.OS==='web'?<WebReveal {...props}/>:<NativeReveal {...props}/>;
}

// V25: web-only composited polish. No frame-by-frame React updates or permanent layer hints.
export function motionCard(kind:'product'|'task'|'suggest',panel=false){
 return Platform.OS==='web'?{dataSet:{...(panel?{gfGlass:'panel'}:{}),gfMotionCard:kind}}:{};
}
export function productVisual(){
 return Platform.OS==='web'?{dataSet:{gfProductVisual:'true'}}:{};
}
type PulseEvent={id:number;expires:number};
type Pulse<T>={target:T;event:PulseEvent};
export function useActionPulse<T>(){
 const [pulse,setPulse]=useState<Pulse<T>|null>(null),sequence=useRef(0);
 const play=(target:T)=>{
  if(Platform.OS!=='web'||(typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches))return;
  setPulse({target,event:{id:++sequence.current,expires:performance.now()+550}});
 };
 return [pulse,play] as const;
}
// Expire only this small overlay, not the entire screen; expired signals cannot replay on remount.
function PulseLayer({event,kind}:{event:PulseEvent;kind:'normal'|'sense'|'pr'}){
 const [active,setActive]=useState(true);
 useEffect(()=>{const timer=setTimeout(()=>setActive(false),Math.max(0,event.expires-performance.now()));return()=>clearTimeout(timer)},[event]);
 return active?React.createElement('span',{'aria-hidden':true,'data-gf-energy-pulse':kind}):null;
}
export function EnergyPulse({event,kind='normal'}:{event?:PulseEvent;kind?:'normal'|'sense'|'pr'}){
 if(Platform.OS!=='web'||!event||performance.now()>=event.expires)return null;
 return <PulseLayer key={event.id} event={event} kind={kind}/>;
}
export function MotionFill({ratio,axis='x',extent=1,style}:{ratio:number;axis?:'x'|'y';extent?:number;style?:StyleProp<ViewStyle>}){
 const value=Number.isFinite(ratio)?Math.max(0,Math.min(1,ratio)):0;
 if(Platform.OS==='web')return <View {...{dataSet:{gfMeter:axis}}} style={[style,axis==='x'?{width:'100%',transform:[{scaleX:value}]}:{height:extent,transform:[{scaleY:value}]}]}/>;
 return <View style={[style,axis==='x'?{width:`${value*100}%`}:{height:extent*value}]}/>;
}

export function CartIcon({size=24}:{size?:number}){
 if(Platform.OS==='web')return React.createElement('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor',style:{color:'#F8F8FB',display:'block'},strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
  React.createElement('path',{d:'M2.5 4h3l2.1 10.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6.2'}),React.createElement('circle',{cx:9.7,cy:20,r:1.65}),React.createElement('circle',{cx:18.3,cy:20,r:1.65}));
 return <View accessible={false} style={{width:size,height:size,position:'relative'}}><View style={{position:'absolute',left:size*.08,top:size*.15,width:size*.2,height:2,backgroundColor:'#fff',borderRadius:1}}/><View style={{position:'absolute',left:size*.28,top:size*.3,width:size*.64,height:size*.37,borderColor:'#fff',borderWidth:1.8,borderTopLeftRadius:2,borderBottomLeftRadius:5,borderBottomRightRadius:5,transform:[{skewX:'-8deg'}]}}/><View style={{position:'absolute',top:size*.17,left:size*.2,width:2,height:size*.48,backgroundColor:'#fff',transform:[{rotate:'-12deg'}]}}/>{[.42,.78].map(x=><View key={x} style={{position:'absolute',left:size*x-size*.075,bottom:size*.04,width:size*.15,height:size*.15,borderRadius:size*.1,borderColor:'#fff',borderWidth:1.5}}/>)}</View>;
}
