import React,{useRef,useState} from 'react';
import {KeyboardAvoidingView,Modal,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View,useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {SPIDER as C,SpiderMark,glass} from './SpiderTheme';
import {SpiderWebAccent} from './SpiderIdentity';
import {useReducedMotion} from './AuthForm';
import {SENSE_MODES,senseReply,type SenseAction,type SenseMode,type SenseReply,type ProgressSummary} from './spider-sense';
import type {Screen} from './Navigation';

type Props={screen:Screen;member:boolean;progress?:ProgressSummary;onNavigate:(action:SenseAction)=>void};
type Turn={id:number;question:string;reply:SenseReply;personal:boolean};
function Glyph({kind,color=C.muted,size=20}:{kind:'send'|'close'|'reset'|'arrow';color?:string;size?:number}){
 const path={send:'M3 11.5 21 3l-5.5 18-4.1-7.8L3 11.5Zm8.4 1.7L21 3',close:'M6 6l12 12M18 6 6 18',reset:'M5 11a7 7 0 1 1 2 5m-2-5V5m0 6h6',arrow:'M4 12h15m-6-6 6 6-6 6'}[kind];
 return <Svg accessible={false} width={size} height={size} viewBox="0 0 24 24"><Path d={path} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none"/></Svg>;
}
const modeFor=(screen:Screen):SenseMode=>screen==='calendar'?'training':screen==='shop'?'gear':'support';
export default function SpiderSense({screen,member,progress,onNavigate}:Props){
 const {width,height}=useWindowDimensions(),wide=width>=900,reduced=useReducedMotion(),compact=width<380;
 const [visible,setVisible]=useState(false),[mode,setMode]=useState<SenseMode>(()=>modeFor(screen));
 const [turns,setTurns]=useState<Turn[]>([]),[input,setInput]=useState(''),[allowed,setAllowed]=useState(false),[suggestionsOpen,setSuggestionsOpen]=useState(true);
 const sequence=useRef(0),list=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const scrollNext=useRef(false);
 const selected=SENSE_MODES.find(m=>m.id===mode)!;
 const close=()=>{setVisible(false);setAllowed(false);setTurns(prev=>prev.filter(t=>!t.personal))};
 const open=()=>{setVisible(true);setMode(modeFor(screen));setSuggestionsOpen(turns.length===0);scrollNext.current=turns.length>0};
 const send=(raw:string)=>{
  const text=raw.trim().slice(0,300);if(!text)return;
  const reply=senseReply(text,mode,{member,progressAllowed:member&&allowed,progress:member&&allowed?progress:undefined});
  const personal=reply.personal===true;
  scrollNext.current=true;setTurns(prev=>[...prev.slice(-11),{id:++sequence.current,question:text,reply,personal}]);setInput('');setSuggestionsOpen(false);
 };
 const navigate=(action:SenseAction)=>{close();onNavigate(action)};
 const togglePermission=()=>{if(!member)return;if(allowed)setTurns(prev=>prev.filter(t=>!t.personal));setAllowed(value=>!value)};
 return <>
  <Pressable accessibilityRole="button" accessibilityLabel="Mở Spider-Sense" onPress={open} style={({pressed})=>[s.launch,wide?s.launchWide:s.launchMobile,pressed&&{opacity:.75}]} {...(Platform.OS==='web'?{dataSet:{gfSenseLaunch:'true'}}:{})}>
   <View style={s.launchIcon}><SpiderMark size={29} color={C.redLight}/></View>{wide&&<View style={s.launchCopy}><Text style={s.launchTitle}>SPIDER-SENSE</Text><Text style={s.launchMeta}>Trợ lý demo</Text></View>}
  </Pressable>
  {visible&&<Modal visible transparent animationType={reduced?'none':'fade'} onRequestClose={close} accessibilityViewIsModal>
   <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={s.overlay}>
    <Pressable accessibilityRole="button" accessibilityLabel="Đóng Spider-Sense" onPress={close} style={StyleSheet.absoluteFill}/>
    <View {...(Platform.OS==='web'?{dataSet:{gfBasePop:'true',gfSensePanel:'true'}}:{})} style={[s.panel,{width:wide?410:'100%',height:Math.min(660,Math.max(280,height-(wide?48:24)))},!wide&&{alignSelf:'center'}]}>
     <View style={[s.header,compact&&s.headerCompact]}><SpiderWebAccent size={100} opacity={.22}/><View style={[s.headerIcon,compact&&s.headerIconCompact]}><SpiderMark size={compact?25:33} color={C.redLight}/></View>
      <View style={{flex:1,minWidth:0,gap:3}}>{!compact&&<Text style={s.kicker}>SPIDER NETWORK / COMMS</Text>}<Text accessibilityRole="header" style={[s.title,compact&&s.titleCompact]}>Spider-Sense AI</Text><Text style={s.demo}>{compact?'DEMO · NỘI BỘ':'DEMO · HƯỚNG DẪN NỘI BỘ'}</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Xóa cuộc trò chuyện" onPress={()=>{setTurns([]);setInput('');setAllowed(false);setSuggestionsOpen(true);scrollNext.current=true}} style={s.iconButton}><Glyph kind="reset" size={19}/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng khung chat" onPress={close} style={s.iconButton}><Glyph kind="close" color={C.white}/></Pressable>
     </View>
     <View style={s.modes}>{SENSE_MODES.map(m=><Pressable key={m.id} accessibilityRole="button" accessibilityLabel={'Chế độ '+m.label} accessibilityState={{selected:mode===m.id}} onPress={()=>{setMode(m.id);setSuggestionsOpen(true);scrollNext.current=true}} style={({pressed})=>[s.mode,mode===m.id&&s.modeOn,pressed&&{opacity:.75}]}><Text style={[s.modeText,mode===m.id&&s.modeTextOn]}>{m.label}</Text></Pressable>)}</View>
     {member&&<Pressable accessibilityRole="checkbox" accessibilityLabel="Cho phép xem tiến độ tuần" aria-checked={allowed} accessibilityState={{checked:allowed}} onPress={togglePermission} style={s.permission}><View style={[s.check,allowed&&s.checkOn]}><Text style={s.checkText}>{allowed?'✓':''}</Text></View><View style={{flex:1,minWidth:0}}><Text style={s.permissionTitle}>Cho phép xem tiến độ tuần</Text><Text style={s.muted}>Chỉ số tổng hợp trên thiết bị; tự tắt khi đóng chat.</Text></View></Pressable>}
     <ScrollView ref={list} style={s.history} contentContainerStyle={s.messages} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator onContentSizeChange={()=>{if(scrollNext.current){scrollNext.current=false;list.current?.scrollToEnd({animated:false})}}}>
      <View style={s.welcome}><View style={s.agent}><SpiderMark size={16} color={C.redLight}/><Text style={s.agentText}>SENSE / CONNECTED LOCAL</Text></View><Text style={s.bubbleText}>Chào bạn! Mình có thể hướng dẫn dùng GymFlow, tìm sản phẩm demo và giải đáp quyền lợi khách/member. Chưa kết nối mô hình AI thật.</Text><Text style={s.muted}>Không gửi câu hỏi ra ngoài. Lịch sử chỉ tồn tại trong phiên này.</Text></View>
      {turns.map(({id,question,reply})=><View key={id} style={s.turn}><View style={s.userBubble}><Text style={s.userLabel}>BẠN</Text><Text selectable style={s.bubbleText}>{question}</Text></View><View style={s.botBubble}><View style={s.agent}><SpiderMark size={15} color={C.redLight}/><Text style={s.agentText}>SPIDER-SENSE</Text></View><Text selectable accessibilityLiveRegion="polite" style={s.bubbleText}>{reply.text}</Text>{reply.action&&<Pressable accessibilityRole="button" accessibilityLabel={reply.action.label} onPress={()=>navigate(reply.action!)} style={({pressed})=>[s.route,pressed&&{opacity:.7}]}><Text style={s.routeText}>{reply.action.label}</Text><Glyph kind="arrow" size={16} color={C.redLight}/></Pressable>}</View></View>)}
      <View style={s.quick}><Pressable accessibilityRole="button" accessibilityLabel="Câu hỏi gợi ý" aria-expanded={suggestionsOpen} accessibilityState={{expanded:suggestionsOpen}} onPress={()=>{if(!suggestionsOpen)scrollNext.current=true;setSuggestionsOpen(v=>!v)}} style={s.suggestionsToggle}><Text style={s.kicker}>GỢI Ý / {selected.label.toUpperCase()}</Text><Text style={s.suggestionIndicator}>{suggestionsOpen?'−':'+'}</Text></Pressable>{suggestionsOpen&&<View style={s.chips}>{selected.prompts.map(q=><Pressable key={q} accessibilityRole="button" accessibilityLabel={q} onPress={()=>send(q)} style={({pressed})=>[s.chip,pressed&&{opacity:.7}]}><Text style={s.chipText}>{q}</Text></Pressable>)}</View>}</View>
     </ScrollView>
     <View style={s.footer}><View style={s.inputRow}><TextInput accessibilityLabel="Nhập câu hỏi cho Spider-Sense" value={input} onChangeText={setInput} onSubmitEditing={()=>send(input)} placeholder={compact?'Nhập câu hỏi…':'Bạn muốn khám phá điều gì?'} placeholderTextColor={C.dim} maxLength={300} returnKeyType="send" style={s.input} autoCorrect autoCapitalize="sentences"/><Pressable accessibilityRole="button" accessibilityLabel="Gửi câu hỏi" disabled={!input.trim()} accessibilityState={{disabled:!input.trim()}} onPress={()=>send(input)} style={({pressed})=>[s.send,!input.trim()&&{opacity:.45},pressed&&{opacity:.7}]}><Glyph kind="send" color={C.white} size={21}/></Pressable></View><Text style={s.footerNote}>Bản demo theo quy tắc · không tư vấn y tế · không gọi API</Text></View>
    </View>
   </KeyboardAvoidingView>
  </Modal>}
 </>
}
const s=StyleSheet.create({
 launch:{position:'absolute',right:16,zIndex:11,backgroundColor:'#211722',borderWidth:1,borderColor:'#9E4058',borderRadius:29,flexDirection:'row',alignItems:'center',gap:8,padding:6,shadowColor:'#000',shadowOpacity:.32,shadowRadius:8,shadowOffset:{width:0,height:4},elevation:7},
 launchWide:{bottom:20,paddingRight:14},launchMobile:{bottom:96,right:14,padding:4},
 launchIcon:{width:45,height:45,borderRadius:23,borderWidth:1,borderColor:'#ED5674',backgroundColor:'#491D2B',alignItems:'center',justifyContent:'center'},
 launchCopy:{gap:2},launchTitle:{color:C.white,fontSize:11,fontWeight:'900',letterSpacing:.7},launchMeta:{color:C.muted,fontSize:11,fontWeight:'600'},
 overlay:{flex:1,backgroundColor:'rgba(3,4,8,.68)',alignItems:'flex-end',justifyContent:'flex-end',padding:12},
 panel:{maxWidth:440,backgroundColor:'#15161F',borderWidth:1,borderColor:'#834457',borderRadius:21,overflow:'hidden',shadowColor:'#000',shadowOpacity:.48,shadowRadius:18,shadowOffset:{width:0,height:8},elevation:16},
 header:{position:'relative',overflow:'hidden',flexDirection:'row',alignItems:'center',padding:12,gap:8,backgroundColor:'#221923',borderBottomWidth:1,borderBottomColor:'#523444'},
 headerCompact:{padding:9,gap:6},headerIconCompact:{width:35,height:35,borderRadius:10},titleCompact:{fontSize:17,lineHeight:21},headerIcon:{width:45,height:45,borderRadius:12,borderWidth:1,borderColor:'#9B4860',backgroundColor:'#381B2A',alignItems:'center',justifyContent:'center'},
 kicker:{fontSize:10,lineHeight:14,color:C.redLight,fontWeight:'900',letterSpacing:.75},title:{fontSize:20,lineHeight:25,fontWeight:'900',color:C.white},demo:{fontSize:10,lineHeight:13,color:'#E8AFBF',fontWeight:'800'},
 iconButton:{width:44,height:44,alignItems:'center',justifyContent:'center',borderRadius:10,borderWidth:1,borderColor:'#553D4D',backgroundColor:'#1C1C25'},
 modes:{flexDirection:'row',gap:5,paddingHorizontal:10,paddingVertical:8,borderBottomWidth:1,borderBottomColor:'#39333E'},
 mode:{flex:1,minWidth:0,minHeight:44,backgroundColor:'#1E2029',borderWidth:1,borderColor:'#3D3D48',borderRadius:9,justifyContent:'center',alignItems:'center',paddingHorizontal:3},
 modeOn:{borderColor:'#E45A75',backgroundColor:'#492332'},modeText:{fontSize:12,fontWeight:'800',color:C.muted,textAlign:'center'},modeTextOn:{color:'#FFE5ED'},
 permission:{flexDirection:'row',alignItems:'center',gap:8,minHeight:44,paddingHorizontal:12,paddingVertical:7,borderBottomWidth:1,borderBottomColor:'#453643',backgroundColor:'#221B25'},
 check:{width:21,height:21,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#9C7380',borderRadius:5},checkOn:{borderColor:C.redLight,backgroundColor:'#B91B39'},checkText:{color:C.white,fontWeight:'900'},
 permissionTitle:{color:C.white,fontSize:12,lineHeight:17,fontWeight:'800'},muted:{color:C.muted,fontSize:11,lineHeight:16},
 history:{flex:1,minHeight:0},messages:{padding:12,gap:13},welcome:{padding:12,backgroundColor:'#241B26',borderWidth:1,borderColor:'#754458',borderRadius:13,gap:8},
 agent:{flexDirection:'row',alignItems:'center',gap:7},agentText:{color:C.redLight,fontSize:10,fontWeight:'900',letterSpacing:.7},
 bubbleText:{color:C.text,fontSize:14,lineHeight:21},turn:{gap:8},userBubble:{maxWidth:'87%',alignSelf:'flex-end',backgroundColor:'#48202F',borderWidth:1,borderColor:'#794258',borderRadius:13,borderBottomRightRadius:4,padding:10,gap:4},
 userLabel:{color:'#FFBED0',fontSize:10,fontWeight:'900',letterSpacing:.5},
 botBubble:{maxWidth:'96%',alignSelf:'flex-start',backgroundColor:'#1D2029',borderWidth:1,borderColor:'#443B49',borderRadius:13,borderBottomLeftRadius:4,padding:11,gap:8},
 route:{minHeight:44,borderWidth:1,borderColor:'#6E4559',backgroundColor:'#2A202B',borderRadius:9,paddingHorizontal:9,paddingVertical:7,flexDirection:'row',gap:8,alignItems:'center',alignSelf:'flex-start'},routeText:{color:C.redLight,fontSize:12,lineHeight:17,fontWeight:'800',flexShrink:1},
 quick:{gap:5},suggestionsToggle:{minHeight:35,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},suggestionIndicator:{fontSize:19,lineHeight:23,color:C.redLight,fontWeight:'800'},chips:{gap:6},chip:{minHeight:44,borderWidth:1,borderColor:'#594154',backgroundColor:'#211C27',borderRadius:10,paddingHorizontal:10,paddingVertical:8,justifyContent:'center'},chipText:{color:C.text,fontSize:12,lineHeight:18,fontWeight:'700'},
 footer:{padding:10,gap:6,borderTopWidth:1,borderTopColor:'#473745',backgroundColor:'#191A23'},inputRow:{flexDirection:'row',alignItems:'center',gap:8},
 input:{flex:1,minWidth:0,minHeight:46,paddingHorizontal:12,paddingVertical:10,borderRadius:11,borderWidth:1,borderColor:'#4F4050',backgroundColor:'#101117',color:C.white,fontSize:16},send:{height:46,width:46,alignItems:'center',justifyContent:'center',borderRadius:11,borderWidth:1,borderColor:C.redLight,backgroundColor:'#C51B3C'},
 footerNote:{fontSize:10,lineHeight:14,color:C.muted,textAlign:'center'}
});
