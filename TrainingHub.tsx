import React from 'react';
import {Pressable,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import Svg,{Circle,Path} from 'react-native-svg';
import {ComicBackdrop,SPIDER as C,glass} from './SpiderTheme';
import {workoutProgress,weeklyTraining,workoutTotals} from './training-insights';
import type {Journal,JournalEntry} from './journal';
import {MotionFill} from './Motion';
import {SpiderWebAccent} from './SpiderIdentity';

const number=(value:number)=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);
const dayShort=['T2','T3','T4','T5','T6','T7','CN'];
function Arrow(){return <Svg width={18} height={18} viewBox="0 0 24 24" accessible={false}><Path d="M4 12h15m-6-6 6 6-6 6" stroke={C.white} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill="none"/></Svg>}
function ProgressRing({percent,compact,wide}:{percent:number;compact:boolean;wide:boolean}){
 const r=43,circumference=2*Math.PI*r;
 return <View style={[h.ring,compact&&{width:84,height:84},wide&&{width:136,height:136}]} accessible accessibilityLabel={`Tiến độ kế hoạch ${percent}%`}>
  <Svg width="100%" height="100%" viewBox="0 0 112 112" accessible={false}>
   <Circle cx={56} cy={56} r={r} fill="#11141B" stroke="#34313B" strokeWidth={9}/>
   {percent>0&&<Circle cx={56} cy={56} r={r} fill="none" stroke={C.redLight} strokeWidth={9} strokeLinecap="round" strokeDasharray={[circumference,circumference]} strokeDashoffset={circumference*(1-percent/100)} rotation={-90} originX={56} originY={56}/>}
  </Svg>
  <View pointerEvents="none" style={h.ringText}><Text style={[h.percent,compact&&{fontSize:19}]}>{percent}%</Text><Text style={h.ringLabel}>TIẾN ĐỘ</Text></View>
 </View>
}
export function TrainingHero({dayLabel,isToday,done,total,rows,nextExercise,onStart,onPlan}:{dayLabel:string;isToday:boolean;done:number;total:number;rows:JournalEntry[];nextExercise?:string;onStart:()=>void;onPlan:()=>void}){
 const stats=workoutTotals(rows),percent=workoutProgress(done,total);
 const {width}=useWindowDimensions(),compact=width<380,wide=width>=900;
 return <View {...glass('hero')} style={[h.hero,compact&&{padding:16}]}>
  <ComicBackdrop variant="hero"/><SpiderWebAccent size={180} opacity={.22}/>
  <View style={h.top}>
   <View style={h.heroCopy}>
    <View style={h.badge}><View style={h.signal}/><Text style={h.badgeText}>{isToday?'HÔM NAY':'NGÀY ĐÃ CHỌN'}</Text></View>
    <Text style={h.date}>{dayLabel}</Text>
    <Text style={[h.heroTitle,compact&&{fontSize:27,lineHeight:32}]}>{total===0?'Sẵn sàng tập luyện':done===total?'Hoàn thành mục tiêu':'Buổi tập của bạn'}</Text>
    <Text style={h.subtitle}>{total===0?'Chưa có kế hoạch cho ngày này.':`${done}/${total} bài trong kế hoạch đã hoàn thành.`}</Text>
   </View>
   <ProgressRing percent={percent} compact={compact} wide={wide}/>
  </View>
  {!!nextExercise&&<View style={h.nextExercise}><Text style={h.metricLabel}>TIẾP THEO</Text><Text style={h.nextText}>{nextExercise}</Text></View>}
  <View style={h.metrics}>
   <Metric label="Đã hoàn thành" value={`${done}/${total}`}/>
   <Metric label="Set đã ghi" value={number(stats.sets)}/>
   <Metric label="Tổng tải (kg)" value={number(stats.volume)}/>
  </View>
  <View style={h.heroActions}>
   <Pressable accessibilityRole="button" onPress={total===0?onPlan:onStart} style={({pressed})=>[h.primary,wide&&{flexGrow:0,minWidth:240},pressed&&{opacity:.78}]}><Text style={h.primaryText}>{total===0?'Tạo kế hoạch':done===total?'Xem buổi tập':done>0?'Tiếp tục tập':'Bắt đầu tập'}</Text><Arrow/></Pressable>
   {total>0&&<Pressable accessibilityRole="button" onPress={onPlan} style={({pressed})=>[h.secondary,pressed&&{opacity:.78}]}><Text style={h.secondaryText}>+ Kế hoạch</Text></Pressable>}
  </View>
 </View>
}
function Metric({label,value}:{label:string;value:string}){return <View style={h.metric}><Text style={h.metricValue} numberOfLines={1} adjustsFontSizeToFit>{value}</Text><Text style={h.metricLabel}>{label}</Text></View>}
export function WeeklyInsights({days,journal,selected,onSelect,range}:{days:string[];journal:Journal;selected:string;onSelect:(day:string)=>void;range:string}){
 const info=weeklyTraining(days,journal),max=Math.max(1,...info.activity.map(d=>d.sets));
 return <View {...glass('panel')} style={h.card}>
  <View style={h.sectionHead}><View style={{flex:1,minWidth:0}}><Text style={h.eyebrow}>HIỆU SUẤT TUẦN</Text><Text style={h.cardTitle}>Tiến bộ tập luyện</Text><Text style={h.subtitle}>{range}</Text></View><View style={h.scopeBadge}><Text style={h.scopeText}>NHẬT KÝ</Text></View></View>
  <View style={h.metrics}><Metric label="Ngày có nhật ký" value={`${info.days}/7`}/><Metric label="Số set" value={number(info.sets)}/><Metric label="Tổng tải (kg)" value={number(info.volume)}/></View>
  <Text style={h.chartLabel}>Set đã ghi mỗi ngày</Text>
  <View style={h.chart}>
   {info.activity.map((day,index)=><Pressable key={day.day} accessibilityRole="button" accessibilityLabel={`${dayShort[index]}, ${day.sets} set đã ghi`} aria-selected={day.day===selected} accessibilityState={{selected:day.day===selected}} onPress={()=>onSelect(day.day)} style={({pressed})=>[h.chartColumn,day.day===selected&&h.chartSelected,pressed&&{opacity:.75}]}>
    <Text style={h.chartNumber} numberOfLines={1} adjustsFontSizeToFit>{number(day.sets)}</Text>
    <View style={h.chartTrack}><MotionFill axis="y" extent={66} ratio={(day.sets?Math.max(7,Math.round(66*day.sets/max)):2)/66} style={[h.chartBar,{backgroundColor:day.day===selected?C.redLight:day.sets?C.red:'#444650'}]}/></View>
    <Text style={[h.chartDay,day.day===selected&&{color:C.white}]}>{dayShort[index]}</Text>
   </Pressable>)}
  </View>
  {info.days===0&&<Text style={h.subtitle}>Chưa có nhật ký trong tuần này. Biểu đồ sẽ cập nhật khi bạn ghi bài tập thực tế.</Text>}
 </View>
}
const h=StyleSheet.create({
 hero:{position:'relative',overflow:'hidden',borderRadius:24,borderWidth:1,borderColor:'#733144',backgroundColor:'#14131A',padding:22,gap:18},
 top:{flexDirection:'row',alignItems:'center',gap:12},heroCopy:{flex:1,minWidth:0,gap:7},
 badge:{flexDirection:'row',alignItems:'center',alignSelf:'flex-start',gap:7,paddingHorizontal:9,paddingVertical:6,borderRadius:12,borderWidth:1,borderColor:'#884057',backgroundColor:'#331922'},
 signal:{width:6,height:6,borderRadius:3,backgroundColor:C.redLight},badgeText:{color:'#FFC1CF',fontSize:11,fontWeight:'800',letterSpacing:1},date:{color:C.muted,fontSize:14,fontWeight:'700'},
 heroTitle:{fontSize:32,lineHeight:37,color:C.white,fontWeight:'900',letterSpacing:-.8},subtitle:{fontSize:14,lineHeight:20,color:C.muted},
 ring:{width:108,height:108,flexShrink:0,position:'relative'},ringText:{position:"absolute",top:0,right:0,bottom:0,left:0,alignItems:'center',justifyContent:'center',gap:2},percent:{color:C.white,fontSize:23,fontWeight:'900',fontVariant:['tabular-nums']},ringLabel:{color:C.muted,fontSize:9,fontWeight:'800',letterSpacing:.6},
 nextExercise:{gap:3,borderLeftWidth:3,borderLeftColor:C.redLight,paddingLeft:10},nextText:{color:C.white,fontSize:15,lineHeight:21,fontWeight:'800'},metrics:{flexDirection:'row',gap:8},metric:{flex:1,minWidth:0,backgroundColor:'#14171F',borderColor:'#42404B',borderWidth:1,borderRadius:12,paddingVertical:11,paddingHorizontal:9,gap:4},metricValue:{color:C.white,fontSize:22,fontWeight:'900',fontVariant:['tabular-nums']},metricLabel:{color:C.muted,fontSize:12,lineHeight:16,fontWeight:'600'},
 heroActions:{flexDirection:'row',flexWrap:'wrap',gap:9},primary:{flexGrow:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10,minHeight:48,paddingHorizontal:18,paddingVertical:12,borderRadius:12,backgroundColor:'#B91634',borderWidth:1,borderColor:C.redLight},primaryText:{color:C.white,fontSize:15,fontWeight:'900'},secondary:{minHeight:48,alignItems:'center',justifyContent:'center',paddingHorizontal:14,borderWidth:1,borderColor:'#664052',backgroundColor:'#241B25',borderRadius:12},secondaryText:{color:C.white,fontSize:14,fontWeight:'700'},
 card:{borderWidth:1,borderColor:C.line,borderRadius:20,padding:18,gap:15,backgroundColor:'#15171E'},sectionHead:{flexDirection:'row',alignItems:'flex-start',gap:8},eyebrow:{color:C.accentLight,fontSize:11,fontWeight:'800',letterSpacing:1.2},cardTitle:{color:C.white,fontSize:23,fontWeight:'900',letterSpacing:-.4,lineHeight:29},scopeBadge:{borderWidth:1,borderColor:'#67384B',borderRadius:8,paddingHorizontal:8,paddingVertical:5,backgroundColor:'#271820'},scopeText:{color:C.accentLight,fontSize:10,fontWeight:'800'},
 chartLabel:{color:C.text,fontSize:14,fontWeight:'800'},chart:{flexDirection:'row',gap:3},chartColumn:{flex:1,minWidth:0,alignItems:'center',gap:5,padding:3,paddingVertical:7,borderWidth:1,borderColor:'transparent',borderRadius:8},chartSelected:{backgroundColor:'#2C1A23',borderColor:'#844154'},chartTrack:{height:66,width:'75%',maxWidth:28,backgroundColor:'#252932',borderRadius:6,justifyContent:'flex-end',overflow:'hidden'},chartBar:{width:'100%',borderRadius:6},chartDay:{color:C.muted,fontSize:12,fontWeight:'800'},chartNumber:{color:C.text,fontSize:12,fontWeight:'800',fontVariant:['tabular-nums']},
});
