import React,{useEffect,useRef,useState} from 'react';
import {KeyboardAvoidingView,Modal,Platform,Pressable,ScrollView,StyleSheet,Text,TextInput,View,useWindowDimensions} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {SPIDER as C,SpiderMark,glass} from './SpiderTheme';
import {SpiderWebAccent} from './SpiderIdentity';
import {useReducedMotion} from './AuthForm';
import {SENSE_MODES,senseReply,type SenseAction,type SenseMode,type SenseReply,type ProgressSummary} from './spider-sense';
import type {Screen} from './Navigation';
import {senseAiConfig} from './sense-ai-config';
import {adultAdmitted} from './age-access';
import {readBudget,reserveBudget} from './sense-ai-budget';
import {INITIAL_SIGNAL,SIGNAL_LABEL,transitionSignal,type SenseEvent} from './sense-session';
import {localPlanRequest,describeLocalPlan} from './sense-local-plan';
import {isSafeSenseAction} from './sense-actions';
import {aiSessionLimit,AI_MIN_INTERVAL_MS,type TrainingRequest} from './sense-ai-request';

type Props={screen:Screen;member:boolean;progress?:ProgressSummary;onNavigate:(action:SenseAction)=>void};
type Turn={id:number;question:string;reply:SenseReply;personal:boolean;source?:'local'|'gemini';pending?:boolean;stopped?:boolean};
function Glyph({kind,color=C.muted,size=20}:{kind:'send'|'close'|'reset'|'arrow';color?:string;size?:number}){
 const path={send:'M3 11.5 21 3l-5.5 18-4.1-7.8L3 11.5Zm8.4 1.7L21 3',close:'M6 6l12 12M18 6 6 18',reset:'M5 11a7 7 0 1 1 2 5m-2-5V5m0 6h6',arrow:'M4 12h15m-6-6 6 6-6 6'}[kind];
 return <Svg accessible={false} width={size} height={size} viewBox="0 0 24 24"><Path d={path} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none"/></Svg>;
}
const modeFor=(screen:Screen):SenseMode=>screen==='calendar'?'training':screen==='shop'?'gear':'support';
export default function SpiderSense({screen,member,progress,onNavigate}:Props){
 const {width,height}=useWindowDimensions(),wide=width>=900,reduced=useReducedMotion(),compact=width<380;
 const [visible,setVisible]=useState(false),[mode,setMode]=useState<SenseMode>(()=>modeFor(screen));
 const [turns,setTurns]=useState<Turn[]>([]),[input,setInput]=useState(''),[allowed,setAllowed]=useState(false),[suggestionsOpen,setSuggestionsOpen]=useState(true);
 const [signal,setSignal]=useState(INITIAL_SIGNAL);
 const emit=(event:SenseEvent)=>setSignal(state=>transitionSignal(state,event));
 const [aiConsent,setAiConsent]=useState(false),[consentOpen,setConsentOpen]=useState(false),[requestCount,setRequestCount]=useState(()=>readBudget(member).count),[streaming,setStreaming]=useState(false);
 const sessionLimit=aiSessionLimit(member);
 const pending=useRef<{id:number;controller:AbortController}|null>(null),lastTraining=useRef<TrainingRequest|undefined>(undefined);
 const sequence=useRef(0),list=useRef<React.ComponentRef<typeof ScrollView>>(null);
 const scrollNext=useRef(false);
 const selected=SENSE_MODES.find(m=>m.id===mode)!;
 const capable=adultAdmitted()&&senseAiConfig.enabled&&!!senseAiConfig.siteKey&&Platform.OS==='web'&&typeof window!=='undefined'&&['gymflow-d6737.web.app','gymflow-d6737.firebaseapp.com'].includes(window.location.hostname);
 const stop=(keep=true)=>{const op=pending.current;if(op){pending.current=null;op.controller.abort();setStreaming(false);emit({type:'stop',request:op.id});if(keep)setTurns(prev=>prev.map(t=>t.id===op.id?{...t,pending:false,stopped:true,reply:{text:t.source==='gemini'&&t.reply.text?t.reply.text:'Đã dừng yêu cầu.'}}:t));else setTurns(prev=>prev.filter(t=>t.id!==op.id))}};
 useEffect(()=>()=>{pending.current?.controller.abort();pending.current=null},[]);
 const close=()=>{stop(false);emit({type:'reset'});setAiConsent(false);setConsentOpen(false);lastTraining.current=undefined;setVisible(false);setAllowed(false);setTurns(prev=>prev.filter(t=>!t.personal))};
 const open=()=>{setVisible(true);setMode(modeFor(screen));setSuggestionsOpen(turns.length===0);scrollNext.current=turns.length>0};
 const send=(raw:string)=>{
  const text=raw.trim().slice(0,300);if(!text||pending.current)return;
  const plan=localPlanRequest(text,mode==='training'?lastTraining.current:undefined);if(plan&&mode!=='training')setMode('training');
  const local=plan?describeLocalPlan(plan):senseReply(text,mode,{member,progressAllowed:member&&allowed,progress:member&&allowed?progress:undefined});
  const request=plan; // Online model only handles allowlisted general plan requests.
  const id=++sequence.current;
  scrollNext.current=true;setInput('');setSuggestionsOpen(false);
  if(!capable||!aiConsent||!request){
   if(plan)lastTraining.current=plan;emit({type:'local',request:id});
   const reply=request&&capable&&!aiConsent?{...local,text:local.text+'\n\nBạn có thể bật Gemini thử nghiệm để nhận mẫu lịch do AI chọn từ danh sách bài tập an toàn.'}:local;
   setTurns(prev=>[...prev.slice(-11),{id,question:text,reply,personal:reply.personal===true,source:'local'}]);return;
  }
  const budget=readBudget(member);
  if(budget.count>=sessionLimit||Date.now()-budget.lastCall<AI_MIN_INTERVAL_MS){
   if(plan)lastTraining.current=plan;emit({type:'local',request:id});
   setTurns(prev=>[...prev.slice(-11),{id,question:text,reply:{...local,text:(budget.count>=sessionLimit?'Đã dùng hết lượt Gemini thử nghiệm trong phiên này.':'Chờ vài giây trước khi gửi yêu cầu Gemini tiếp.')+'\n\n'+local.text},personal:false,source:'local'}]);return;
  }
  const controller=new AbortController();pending.current={id,controller};setStreaming(true);emit({type:'begin',request:id});const reserved=reserveBudget(member);setRequestCount(reserved.count);
  setTurns(prev=>[...prev.slice(-11),{id,question:text,reply:{text:'Đang kết nối Gemini…'},personal:false,source:'local',pending:true}]);
  void import('./sense-ai').then(({streamTraining})=>streamTraining(request,partial=>{
   if(pending.current?.id!==id)return;scrollNext.current=true;emit({type:'chunk',request:id});
   setTurns(prev=>prev.map(t=>t.id===id?{...t,source:'gemini',reply:{text:partial}}:t));
  },controller.signal)).then(final=>{
   if(pending.current?.id!==id)return;lastTraining.current=request;emit({type:'complete',request:id});
   setTurns(prev=>prev.map(t=>t.id===id?{...t,source:'gemini',pending:false,reply:{text:final,action:{screen:'calendar',label:'Mở Tập luyện'}}}:t));
  }).catch(()=>{
   if(pending.current?.id!==id)return;scrollNext.current=true;if(plan)lastTraining.current=plan;emit({type:'fallback',request:id});
   setTurns(prev=>prev.map(t=>t.id===id?{...t,source:'local',pending:false,reply:{...local,text:'Gemini chưa khả dụng hoặc đã hết hạn mức miễn phí. Không tự chuyển sang gói trả phí.\n\nHướng dẫn cục bộ: '+local.text}}:t));
  }).finally(()=>{if(pending.current?.id===id){pending.current=null;setStreaming(false)}});
 };
 const navigate=(action:SenseAction)=>{if(!isSafeSenseAction(action))return;close();onNavigate(action)};
 const togglePermission=()=>{if(!member)return;if(allowed)setTurns(prev=>prev.filter(t=>!t.personal));setAllowed(value=>!value)};
 return <>
  <Pressable accessibilityRole="button" accessibilityLabel="Mở Spider-Sense" onPress={open} style={({pressed})=>[s.launch,wide?s.launchWide:s.launchMobile,pressed&&{opacity:.75}]} {...(Platform.OS==='web'?{dataSet:{gfSenseLaunch:'true'}}:{})}>
   <View style={s.launchIcon}><SpiderMark size={29} color={C.redLight}/></View>{wide&&<View style={s.launchCopy}><Text style={s.launchTitle}>SPIDER-SENSE</Text><Text style={s.launchMeta}>{capable?'Trợ lý GymFlow':'Hướng dẫn cục bộ'}</Text></View>}
  </Pressable>
  {visible&&<Modal visible transparent animationType={reduced?'none':'fade'} onRequestClose={close} accessibilityViewIsModal>
   <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={s.overlay}>
    <Pressable accessibilityRole="button" accessibilityLabel="Đóng Spider-Sense" onPress={close} style={StyleSheet.absoluteFill}/>
    <View {...(Platform.OS==='web'?{dataSet:{gfBasePop:'true',gfSensePanel:'true'}}:{})} style={[s.panel,{width:wide?410:'100%',height:Math.min(660,Math.max(280,height-(wide?48:24)))},!wide&&{alignSelf:'center'}]}>
     <View style={[s.header,compact&&s.headerCompact]}><SpiderWebAccent size={100} opacity={.22}/><View style={[s.headerIcon,compact&&s.headerIconCompact]}><SpiderMark size={compact?25:33} color={C.redLight}/></View>
      <View style={{flex:1,minWidth:0,gap:3}}>{!compact&&<Text style={s.kicker}>SPIDER NETWORK / COMMS</Text>}<Text accessibilityRole="header" style={[s.title,compact&&s.titleCompact]}>Spider-Sense AI</Text><Text style={s.demo}>{aiConsent?'GEMINI · FREE':capable?'LOCAL · AI TÙY CHỌN':compact?'LOCAL · NỘI BỘ':'LOCAL · HƯỚNG DẪN NỘI BỘ'}</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Xóa cuộc trò chuyện" onPress={()=>{stop(false);setTurns([]);emit({type:'reset'});setInput('');setAllowed(false);setAiConsent(false);setConsentOpen(false);lastTraining.current=undefined;setSuggestionsOpen(true);scrollNext.current=true}} style={s.iconButton}><Glyph kind="reset" size={19}/></Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Đóng khung chat" onPress={close} style={s.iconButton}><Glyph kind="close" color={C.white}/></Pressable>
     </View>
     <View accessibilityLiveRegion="polite" style={s.signalBar}><View style={[s.signalDot,signal.phase==='connecting'||signal.phase==='streaming'?{backgroundColor:'#FFB957'}:signal.phase==='fallback'||signal.phase==='stopped'?{backgroundColor:'#92939D'}:{backgroundColor:'#67D6A2'}]}/><Text style={s.signalText}>{SIGNAL_LABEL[signal.phase]}</Text><Text style={s.signalMeta}>{capable&&aiConsent?'AI THỬ NGHIỆM':'LOCAL · MẪU THAM KHẢO'}</Text></View>
     <View style={s.modes}>{SENSE_MODES.map(m=><Pressable key={m.id} accessibilityRole="button" accessibilityLabel={'Chế độ '+m.label} accessibilityState={{selected:mode===m.id}} onPress={()=>{setMode(m.id);setSuggestionsOpen(true);scrollNext.current=true}} disabled={streaming} style={({pressed})=>[s.mode,mode===m.id&&s.modeOn,pressed&&{opacity:.75}]}><Text style={[s.modeText,mode===m.id&&s.modeTextOn]}>{m.label}</Text></Pressable>)}</View>
     {member&&<Pressable accessibilityRole="checkbox" accessibilityLabel="Cho phép xem tiến độ tuần" aria-checked={allowed} accessibilityState={{checked:allowed}} onPress={togglePermission} style={s.permission}><View style={[s.check,allowed&&s.checkOn]}><Text style={s.checkText}>{allowed?'✓':''}</Text></View><View style={{flex:1,minWidth:0}}><Text style={s.permissionTitle}>Cho phép xem tiến độ tuần</Text><Text style={s.muted}>Chỉ số tổng hợp trên thiết bị; tự tắt khi đóng chat.</Text></View></Pressable>}
     {capable&&<View style={s.aiStrip}><Pressable accessibilityRole="button" accessibilityLabel={aiConsent?'Tắt Gemini':'Bật Gemini thử nghiệm'} onPress={()=>{if(aiConsent){stop(false);setAiConsent(false);lastTraining.current=undefined}else setConsentOpen(true)}} style={s.aiToggle}><View style={[s.aiDot,aiConsent&&s.aiDotOn]}/><View style={{flex:1,minWidth:0}}><Text style={s.permissionTitle}>{aiConsent?'Gemini đang bật · '+Math.max(0,sessionLimit-requestCount)+' lượt còn lại':'Bật Gemini thử nghiệm'}</Text><Text style={s.muted}>{member?'Member':'Khách · không cần tài khoản'} · {sessionLimit} lượt/phiên</Text></View><Text style={s.linkSmall}>{aiConsent?'Tắt':'Bật'}</Text></Pressable></View>}
     <ScrollView ref={list} style={s.history} contentContainerStyle={s.messages} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator onContentSizeChange={()=>{if(scrollNext.current){scrollNext.current=false;list.current?.scrollToEnd({animated:false})}}}>
      <View style={s.welcome}><View style={s.agent}><SpiderMark size={16} color={C.redLight}/><Text style={s.agentText}>SENSE / CONNECTED LOCAL</Text></View><Text style={s.bubbleText}>{capable?'Chào bạn! Hỏi về GymFlow hoặc bật Gemini thử nghiệm trong Training để nhận lịch tập minh họa theo số buổi, mục tiêu và dụng cụ. Gear Lab và Hỗ trợ vẫn lấy thông tin nội bộ.':'Chào bạn! Mình có thể tạo mẫu lịch tập theo số buổi, thời gian và dụng cụ, hướng dẫn Gear Lab hoặc giải đáp quyền lợi khách/member. Hiện là trợ lý cục bộ, chưa dùng mô hình AI trực tuyến.'}</Text><Text style={s.muted}>{capable?'Chỉ gửi tham số lịch tập chung khi bật Gemini, không gửi hồ sơ, nhật ký, câu hỏi nguyên văn hay lịch sử chat.':'Không gửi câu hỏi ra ngoài. Lịch sử chỉ tồn tại trong phiên này.'}</Text></View>
      {turns.map(({id,question,reply,source,pending:waiting,stopped})=><View key={id} style={s.turn}><View style={s.userBubble}><Text style={s.userLabel}>BẠN</Text><Text selectable style={s.bubbleText}>{question}</Text></View><View style={s.botBubble}><View style={s.agent}><SpiderMark size={15} color={C.redLight}/><Text style={s.agentText}>{source==='gemini'?'GEMINI · TRỰC TIẾP':waiting?'GEMINI · ĐANG KẾT NỐI':'SPIDER-SENSE · LOCAL'}</Text></View><Text selectable accessibilityLiveRegion={waiting?'none':'polite'} style={s.bubbleText}>{reply.text}</Text>{stopped&&<Text style={s.muted}>Đã dừng tạo câu trả lời.</Text>}{reply.action&&isSafeSenseAction(reply.action)&&<Pressable accessibilityRole="button" accessibilityLabel={reply.action.label} onPress={()=>navigate(reply.action!)} style={({pressed})=>[s.route,pressed&&{opacity:.7}]}><Text style={s.routeText}>{reply.action.label}</Text><Glyph kind="arrow" size={16} color={C.redLight}/></Pressable>}</View></View>)}
      <View style={s.quick}><Pressable accessibilityRole="button" accessibilityLabel="Câu hỏi gợi ý" aria-expanded={suggestionsOpen} accessibilityState={{expanded:suggestionsOpen}} onPress={()=>{if(!suggestionsOpen)scrollNext.current=true;setSuggestionsOpen(v=>!v)}} style={s.suggestionsToggle}><Text style={s.kicker}>GỢI Ý / {selected.label.toUpperCase()}</Text><Text style={s.suggestionIndicator}>{suggestionsOpen?'−':'+'}</Text></Pressable>{suggestionsOpen&&<View style={s.chips}>{(mode==='training'?['Lập lịch Upper/Lower 4 buổi/tuần','Lập lịch Full Body 3 buổi/tuần','Cách tập squat?',...(member?['Xem tiến độ của tôi']:[])]:selected.prompts).map(q=><Pressable key={q} accessibilityRole="button" accessibilityLabel={q} disabled={streaming} onPress={()=>send(q)} style={({pressed})=>[s.chip,pressed&&{opacity:.7}]}><Text style={s.chipText}>{q}</Text></Pressable>)}</View>}</View>
     </ScrollView>
     <View style={s.footer}><View style={s.inputRow}><TextInput accessibilityLabel="Nhập câu hỏi cho Spider-Sense" value={input} editable={!streaming} onChangeText={setInput} onSubmitEditing={()=>send(input)} placeholder={compact?'Nhập câu hỏi…':'Bạn muốn khám phá điều gì?'} placeholderTextColor={C.dim} maxLength={300} returnKeyType="send" style={s.input} autoCorrect autoCapitalize="sentences"/><Pressable accessibilityRole="button" accessibilityLabel={streaming?'Dừng tạo câu trả lời':'Gửi câu hỏi'} disabled={!streaming&&!input.trim()} accessibilityState={{disabled:!streaming&&!input.trim()}} onPress={()=>streaming?stop():send(input)} style={({pressed})=>[s.send,!streaming&&!input.trim()&&{opacity:.45},pressed&&{opacity:.7}]}>{streaming?<View style={s.stopSquare}/>:<Glyph kind="send" color={C.white} size={21}/>}</Pressable></View><Text style={s.footerNote}>{aiConsent?'Gemini Free · mẫu tham khảo · không tư vấn y tế':'Mẫu tham khảo cục bộ · không gọi API'}</Text></View>
     {consentOpen&&<View style={s.consentOverlay}><ScrollView style={{flexGrow:0}} contentContainerStyle={s.consentCard} keyboardShouldPersistTaps="handled"><Text style={s.kicker}>SPIDER-SENSE / GEMINI PILOT</Text><Text style={s.title}>Thử AI miễn phí</Text><Text style={s.bubbleText}>Dành cho khách và thành viên từ 18 tuổi đang ở Việt Nam. Google xử lý tham số lịch tập chung đã lọc để Gemini chọn bài từ danh sách mẫu. Google có thể dùng yêu cầu và kết quả của gói miễn phí để cải thiện dịch vụ. Không gửi câu hỏi nguyên văn, hồ sơ, nhật ký hay dữ liệu nhạy cảm; Firebase xử lý xác thực kỹ thuật.</Text><Text style={s.muted}>Tối đa {sessionLimit} yêu cầu trong phiên trình duyệt này, có thể hết quota. Chỉ mẫu tham khảo, không tự ghi lịch tập hoặc tư vấn y tế. Bằng cách bật, bạn xác nhận đang ở Việt Nam.</Text><Pressable accessibilityRole="button" accessibilityLabel="Tôi ở Việt Nam · Bật Gemini" onPress={()=>{setConsentOpen(false);setAiConsent(true)}} style={s.consentPrimary}><Text style={s.permissionTitle}>Tôi ở Việt Nam · Bật Gemini</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Hủy bật Gemini" onPress={()=>setConsentOpen(false)} style={s.consentSecondary}><Text style={s.permissionTitle}>Không, dùng hướng dẫn cục bộ</Text></Pressable></ScrollView></View>}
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
 signalBar:{minHeight:28,flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:12,backgroundColor:'#181B23',borderBottomWidth:1,borderBottomColor:'#39333E'},signalDot:{height:7,width:7,borderRadius:4},signalText:{color:C.white,fontSize:10,fontWeight:'900',letterSpacing:.5},signalMeta:{color:C.muted,fontSize:9,fontWeight:'700',marginLeft:'auto'},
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
 aiStrip:{borderBottomWidth:1,borderBottomColor:'#463546',backgroundColor:'#1D1823'},aiToggle:{minHeight:44,flexDirection:'row',gap:7,alignItems:'center',justifyContent:'space-between',paddingHorizontal:11,paddingVertical:6},aiDot:{width:8,height:8,borderRadius:4,backgroundColor:'#B0A2AD'},aiDotOn:{backgroundColor:'#F56382'},linkSmall:{color:C.redLight,fontSize:12,fontWeight:'800'},stopSquare:{height:16,width:16,borderRadius:3,backgroundColor:C.white},consentOverlay:{position:'absolute',top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(5,5,10,.85)',justifyContent:'center',padding:12,zIndex:10},consentCard:{padding:15,gap:10,borderWidth:1,borderColor:'#9A4B64',borderRadius:15,backgroundColor:'#211B26'},consentPrimary:{minHeight:44,borderRadius:10,backgroundColor:'#B81B3A',borderWidth:1,borderColor:C.redLight,padding:9,alignItems:'center',justifyContent:'center'},consentSecondary:{minHeight:44,borderRadius:10,borderWidth:1,borderColor:'#5A4354',padding:9,alignItems:'center',justifyContent:'center'},
 footerNote:{fontSize:10,lineHeight:14,color:C.muted,textAlign:'center'}
});
