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

export function CartIcon({size=24}:{size?:number}){
 if(Platform.OS==='web')return React.createElement('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor',style:{color:'#F8F8FB',display:'block'},strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},
  React.createElement('path',{d:'M2.5 4h3l2.1 10.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6.2'}),React.createElement('circle',{cx:9.7,cy:20,r:1.65}),React.createElement('circle',{cx:18.3,cy:20,r:1.65}));
 return <View accessible={false} style={{width:size,height:size,position:'relative'}}><View style={{position:'absolute',left:size*.08,top:size*.15,width:size*.2,height:2,backgroundColor:'#fff',borderRadius:1}}/><View style={{position:'absolute',left:size*.28,top:size*.3,width:size*.64,height:size*.37,borderColor:'#fff',borderWidth:1.8,borderTopLeftRadius:2,borderBottomLeftRadius:5,borderBottomRightRadius:5,transform:[{skewX:'-8deg'}]}}/><View style={{position:'absolute',top:size*.17,left:size*.2,width:2,height:size*.48,backgroundColor:'#fff',transform:[{rotate:'-12deg'}]}}/>{[.42,.78].map(x=><View key={x} style={{position:'absolute',left:size*x-size*.075,bottom:size*.04,width:size*.15,height:size*.15,borderRadius:size*.1,borderColor:'#fff',borderWidth:1.5}}/>)}</View>;
}
