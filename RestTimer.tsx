import React,{useEffect,useState} from 'react';
import {Pressable,StyleSheet,Text,View} from 'react-native';
import {SPIDER as C,glass} from './SpiderTheme';
import {MotionFill} from './Motion';
export default function RestTimer(){
 const [preset,setPreset]=useState(60),[remaining,setRemaining]=useState(60),[end,setEnd]=useState<number|null>(null);
 useEffect(()=>{if(end===null)return;const tick=()=>{const value=Math.max(0,Math.ceil((end-Date.now())/1000));setRemaining(value);if(!value)setEnd(null)};tick();const timer=setInterval(tick,200);return()=>clearInterval(timer)},[end]);
 const choose=(n:number)=>{setPreset(n);setRemaining(n);setEnd(null)};
 const toggle=()=>{if(end!==null){setRemaining(Math.max(0,Math.ceil((end-Date.now())/1000)));setEnd(null)}else{const duration=remaining||preset;setRemaining(duration);setEnd(Date.now()+duration*1000)}};
 return <View {...glass('panel')} style={t.panel}>
 <View style={t.head}><View style={{flex:1}}><Text style={t.title}>Đồng hồ nghỉ giữa set</Text><Text style={t.meta}>Chọn thời gian nghỉ của bạn.</Text></View><Text style={t.clock} accessibilityLabel={remaining+' giây còn lại'}>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</Text></View>
 <View style={t.track}><MotionFill ratio={remaining/preset} style={t.fill}/></View>
 <View style={t.row}>{[30,60,90,120].map(n=><Pressable accessibilityRole="button" accessibilityState={{selected:n===preset}} key={n} onPress={()=>choose(n)} style={[t.preset,n===preset&&t.active]}><Text style={t.label}>{n}s</Text></Pressable>)}</View>
 <View style={t.row}><Pressable accessibilityRole="button" onPress={toggle} style={[t.preset,t.primary]}><Text style={t.label}>{end!==null?'Tạm dừng':remaining===0?'Bắt đầu lại':'Bắt đầu'}</Text></Pressable><Pressable accessibilityRole="button" onPress={()=>choose(preset)} style={t.preset}><Text style={t.label}>Đặt lại</Text></Pressable></View>
 {remaining===0&&<Text accessibilityLiveRegion="polite" style={t.meta}>Hết thời gian nghỉ!</Text>}</View>
}
const t=StyleSheet.create({panel:{backgroundColor:'rgba(22,23,30,.82)',padding:20,borderWidth:1,borderColor:C.line,borderRadius:20,gap:14},head:{flexDirection:'row',gap:14,alignItems:'center'},title:{fontSize:18,fontWeight:'800',color:C.text},meta:{fontSize:14,lineHeight:20,color:C.muted},clock:{color:C.white,fontSize:34,fontWeight:'900',fontVariant:['tabular-nums'],letterSpacing:-1.6},track:{height:6,borderRadius:4,backgroundColor:C.raised,overflow:'hidden'},fill:{height:'100%',backgroundColor:C.red,borderRadius:4},row:{flexDirection:'row',gap:8},preset:{backgroundColor:C.raised,borderColor:C.line,borderWidth:1,borderRadius:12,minHeight:44,flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:8},active:{borderColor:C.red,backgroundColor:C.redDark},primary:{backgroundColor:'#C9183A',borderColor:C.red},label:{color:C.white,fontSize:14,fontWeight:'800'}});
