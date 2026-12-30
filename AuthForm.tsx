import React,{useEffect,useRef,useState} from 'react';
import {AccessibilityInfo,ActivityIndicator,Animated,Easing,Platform,Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {SPIDER as C,glass} from './SpiderTheme';
import {firebaseEnabled,register,login,resetPassword,type FirebaseUser} from './firebase-auth';
import {authErrorMessage,validateAuth,type AuthMode,type AuthFields} from './auth-validation';

type Props={onSignedIn:(user:FirebaseUser,registered:boolean,importGuest?:boolean)=>void;initialMode?:'login'|'register';allowGuestImport?:boolean;onGuest?:()=>void;onClose?:()=>void;inactive?:boolean;compact?:boolean;dense?:boolean;short?:boolean};
type Glyph='user'|'email'|'lock'|'eye'|'eye-off'|'arrow'|'shield'|'close';
function Icon({type,size=20,color=C.muted}:{type:Glyph;size?:number;color?:string}){
 const paths:Record<Glyph,string>={
  user:'M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  email:'M3 5h18v14H3z M3 6l9 7 9-7',
  lock:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
  eye:'M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  'eye-off':'M3 3l18 18 M10.5 5.1C17.2 4.2 22 12 22 12a18 18 0 0 1-3 3.8 M6 6.7A19 19 0 0 0 2 12s3.8 7 10 7c1.5 0 2.9-.4 4.1-1',
  arrow:'M4 12h15 M13 6l6 6-6 6',
  close:'M6 6l12 12 M18 6L6 18',
  shield:'M12 3l8 3v6c0 5-4.7 8.1-8 9-3.3-.9-8-4-8-9V6z M9 12l2 2 4-4'
 };
 return <Svg accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" {...(Platform.OS==='web'?{'aria-hidden':true}:{})} width={size} height={size} viewBox="0 0 24 24"><Path d={paths[type]} stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" fill="none"/></Svg>
}
export function useReducedMotion(){
 const [reduced,setReduced]=useState(()=>Platform.OS==='web'&&typeof window!=='undefined'&&typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  if(Platform.OS==='web'&&typeof window!=='undefined'&&typeof window.matchMedia==='function'){
   const media=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(media.matches);
   change();media.addEventListener?.('change',change);return()=>media.removeEventListener?.('change',change);
  }
  let live=true;AccessibilityInfo.isReduceMotionEnabled().then(v=>{if(live)setReduced(v)}).catch(()=>{});
  const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>{live=false;sub.remove()};
 },[]);
 return reduced;
}
export default function AuthForm({onSignedIn,onGuest,onClose,initialMode='login',allowGuestImport=false,inactive=false,compact=false,dense:viewportDense=false,short=false}:Props){
 const [mode,setMode]=useState<AuthMode>(initialMode),[fields,setFields]=useState<AuthFields>({name:'',email:'',password:'',confirm:''}),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [importGuest,setImportGuest]=useState(false);
 const dense=viewportDense||mode==='register';
 const blocked=busy||inactive,web=Platform.OS==='web';
 const [tabsWidth,setTabsWidth]=useState(0);
 const reduced=useReducedMotion(),content=useRef(new Animated.Value(1)).current,indicator=useRef(new Animated.Value(initialMode==='register'?1:0)).current,direction=useRef(1),running=useRef(false);
 const emailRef=useRef<React.ComponentRef<typeof TextInput>>(null),passwordRef=useRef<React.ComponentRef<typeof TextInput>>(null),confirmRef=useRef<React.ComponentRef<typeof TextInput>>(null);
 const set=(key:keyof AuthFields,value:string)=>{setFields(p=>({...p,[key]:value}));setError('');setNotice('')};
 const change=(next:AuthMode)=>{
  if(inactive||running.current||next===mode)return;
  direction.current=next==='register'||next==='reset'?1:-1;
  if(!web){content.stopAnimation();indicator.stopAnimation();content.setValue(reduced?1:0)}
  setMode(next);setImportGuest(false);setFields(p=>({...p,password:'',confirm:''}));setVisible(false);setError('');setNotice('');
 };
 useEffect(()=>{
  if(web)return;
  const useNativeDriver=true;
  const animations=Animated.parallel([
   Animated.timing(content,{toValue:1,duration:reduced?0:240,easing:Easing.out(Easing.cubic),useNativeDriver}),
   Animated.timing(indicator,{toValue:mode==='register'?1:0,duration:reduced?0:280,easing:Easing.out(Easing.cubic),useNativeDriver})
  ]);
  animations.start();return()=>animations.stop();
 },[mode,reduced,content,indicator,web]);
 const submit=async()=>{if(inactive||running.current||!firebaseEnabled)return;const invalid=validateAuth(mode,fields);if(invalid){setError(invalid);return}running.current=true;setBusy(true);setError('');setNotice('');
 try{
  if(mode==='reset'){await resetPassword(fields.email);setNotice('Nếu email thuộc một tài khoản, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu.');return}
  const signed=mode==='register'?await register(fields.name,fields.email,fields.password):await login(fields.email,fields.password);
  setFields(p=>({...p,password:'',confirm:''}));onSignedIn(signed,mode==='register',mode==='register'&&allowGuestImport&&importGuest);
 }catch(err){setError(authErrorMessage(err))}finally{running.current=false;setBusy(false)}};
 const webData=(key:string)=>Platform.OS==='web'?{dataSet:{[key]:'true'}}:{};
 return <View {...glass('panel')} {...(Platform.OS==='web'?{dataSet:{gfGlass:'panel',gfAuthCard:'true'}}:{})} style={[a.card,compact&&a.compact,dense&&a.cardDense,short&&a.cardShort]}>
  <View style={a.topLine}/>
  {(mode!=='reset'||onClose)&&<View style={a.header}>
  {mode!=='reset'?<View style={a.tabs} onLayout={web?undefined:e=>setTabsWidth(e.nativeEvent.layout.width)}>
  {web?<View pointerEvents="none" {...{dataSet:{gfAuthIndicator:mode}}} style={a.indicator}/>:tabsWidth>0&&<Animated.View pointerEvents="none" style={[a.indicator,{width:(tabsWidth-10)/2,transform:[{translateX:indicator.interpolate({inputRange:[0,1],outputRange:[0,(tabsWidth-10)/2]})}]}]}/>}
  {(['login','register'] as const).map(v=><Pressable key={v} accessibilityRole="button" accessibilityState={{selected:mode===v,disabled:blocked}} disabled={blocked} onPress={()=>change(v)} style={({pressed})=>[a.tab,dense&&a.tabDense,pressed&&{opacity:.78}]}><Text style={[a.tabLabel,mode===v&&{color:C.white}]}>{v==='login'?'Đăng nhập':'Đăng ký'}</Text></Pressable>)}
  </View>:<Text style={a.resetHeader}>Tài khoản</Text>}
  {!!onClose&&<Pressable accessibilityRole="button" accessibilityLabel="Đóng đăng nhập / đăng ký" accessibilityState={{disabled:blocked}} disabled={blocked} onPress={()=>{if(!inactive&&!running.current)onClose()}} style={({pressed})=>[a.close,short&&a.closeShort,busy&&{opacity:.45},pressed&&{opacity:.7}]}><Icon type="close" color={C.white} size={21}/></Pressable>}
  </View>}
  <Animated.View {...(web?{dataSet:{gfAuthBody:mode}}:{})} style={[a.body,dense&&a.bodyDense,short&&a.bodyShort,!web&&{opacity:content.interpolate({inputRange:[0,1],outputRange:[.2,1]}),transform:[{translateX:content.interpolate({inputRange:[0,1],outputRange:[reduced?0:direction.current*14,0]})}]}]}>
   <View style={{gap:dense?3:6}}><Text style={[a.title,compact&&{fontSize:30},dense&&a.titleDense,short&&a.titleShort]}>{mode==='register'?'Tạo tài khoản':mode==='reset'?'Quên mật khẩu?':'Chào mừng trở lại'}</Text><Text style={[a.sub,dense&&a.subDense]}>{mode==='register'?'Bắt đầu hành trình luyện tập của bạn.':mode==='reset'?'Nhập email để nhận liên kết đặt lại.':'Đăng nhập để tiếp tục hành trình của bạn.'}</Text></View>
   {mode==='register'&&<View style={[a.field,dense&&a.fieldDense]}><Text style={a.label}>Tên hiển thị</Text><View style={[a.fieldControl,dense&&a.controlDense]} {...webData('gfAuthInput')}><Icon type="user"/><TextInput accessibilityLabel="Tên hiển thị" autoComplete="name" style={[a.input,dense&&a.inputDense]} value={fields.name} onChangeText={v=>set('name',v)} editable={!blocked} maxLength={60} placeholder="Tên của bạn" placeholderTextColor={C.dim} returnKeyType="next" onSubmitEditing={()=>emailRef.current?.focus()}/></View></View>}
   <View style={[a.field,dense&&a.fieldDense]}><Text style={a.label}>Email</Text><View style={[a.fieldControl,dense&&a.controlDense]} {...webData('gfAuthInput')}><Icon type="email"/><TextInput ref={emailRef} accessibilityLabel="Email" autoComplete="email" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={[a.input,dense&&a.inputDense]} value={fields.email} onChangeText={v=>set('email',v)} editable={!blocked} placeholder="you@example.com" placeholderTextColor={C.dim} returnKeyType={mode==='reset'?'done':'next'} onSubmitEditing={()=>mode==='reset'?void submit():passwordRef.current?.focus()}/></View></View>
   {mode!=='reset'&&<><View style={[a.field,dense&&a.fieldDense]}><Text style={a.label}>Mật khẩu</Text><View style={[a.fieldControl,dense&&a.controlDense]} {...webData('gfAuthInput')}><Icon type="lock"/><TextInput ref={passwordRef} accessibilityLabel="Mật khẩu" autoComplete={mode==='register'?'new-password':'current-password'} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} style={[a.input,dense&&a.inputDense]} value={fields.password} onChangeText={v=>set('password',v)} editable={!blocked} placeholder={mode==='register'?'Ít nhất 8 ký tự':'Nhập mật khẩu'} placeholderTextColor={C.dim} returnKeyType={mode==='register'?'next':'done'} onSubmitEditing={()=>mode==='register'?confirmRef.current?.focus():void submit()}/><Pressable accessibilityRole="button" accessibilityLabel={visible?'Ẩn mật khẩu':'Hiện mật khẩu'} disabled={blocked} style={a.show} onPress={()=>setVisible(v=>!v)}><Icon type={visible?'eye-off':'eye'} size={22}/></Pressable></View></View>
   {mode==='register'&&<View style={[a.field,dense&&a.fieldDense]}><Text style={a.label}>Xác nhận mật khẩu</Text><View style={[a.fieldControl,dense&&a.controlDense]} {...webData('gfAuthInput')}><Icon type="lock"/><TextInput ref={confirmRef} accessibilityLabel="Xác nhận mật khẩu" autoComplete="new-password" secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} style={[a.input,dense&&a.inputDense]} value={fields.confirm} onChangeText={v=>set('confirm',v)} editable={!blocked} placeholder="Nhập lại mật khẩu" placeholderTextColor={C.dim} returnKeyType="done" onSubmitEditing={()=>void submit()}/></View></View>}</>}
   {mode==='register'&&allowGuestImport&&<Pressable accessibilityRole="checkbox" accessibilityLabel="Chuyển dữ liệu tập luyện khách sang tài khoản mới" aria-checked={importGuest} accessibilityState={{checked:importGuest,disabled:blocked}} disabled={blocked} onPress={()=>setImportGuest(v=>!v)} style={[a.importChoice,short&&a.importShort]}><View style={[a.importCheck,importGuest&&a.importCheckOn]}><Text style={a.importCheckText}>{importGuest?'✓':''}</Text></View><View style={{flex:1,minWidth:0,gap:3}}><Text style={a.label}>Chuyển dữ liệu tập luyện (tùy chọn)</Text><Text style={[a.securityText,{textAlign:'left'}]}>Sao chép lịch, nhật ký, mẫu lịch và mục tiêu sang tài khoản mới. Bản khách vẫn giữ nguyên.</Text></View></Pressable>}
   {mode==='login'&&<Pressable accessibilityRole="button" disabled={blocked} onPress={()=>change('reset')} style={[a.link,dense&&!compact&&a.linkDense]}><Text style={a.linkText}>Quên mật khẩu?</Text></Pressable>}
   {!firebaseEnabled&&<Text style={a.info}>Firebase chưa được kết nối với project. Bạn có thể tiếp tục sử dụng chế độ hiện tại.</Text>}
   {!!error&&<Text accessibilityLiveRegion="polite" style={a.error}>{error}</Text>}
   {!!notice&&<Text accessibilityLiveRegion="polite" style={a.info}>{notice}</Text>}
   <Pressable accessibilityRole="button" accessibilityState={{disabled:blocked||!firebaseEnabled,busy}} disabled={blocked||!firebaseEnabled} onPress={submit} {...webData('gfAuthPrimary')} style={({pressed})=>[a.primary,dense&&a.primaryDense,(busy||!firebaseEnabled)&&{opacity:.5},pressed&&{opacity:.8}]}>{busy?<ActivityIndicator color={C.white}/>:<Text style={a.primaryText}>{mode==='login'?'Đăng nhập':mode==='register'?'Đăng ký':'Gửi hướng dẫn'}</Text>}</Pressable>
   {mode==='reset'&&<Pressable accessibilityRole="button" disabled={blocked} onPress={()=>change('login')} style={[a.link,dense&&!compact&&a.linkDense]}><Text style={a.linkText}>Quay lại đăng nhập</Text></Pressable>}
  </Animated.View>
  {!!onGuest&&<View style={[a.guestArea,dense&&{gap:4}]}><View style={a.divider}/><Pressable accessibilityRole="button" disabled={blocked} onPress={onGuest} style={[a.guest,short&&{minHeight:40}]}><Text style={a.guestText}>Tiếp tục với dữ liệu trên thiết bị</Text><Icon type="arrow" size={18}/></Pressable></View>}
  {!dense&&<View style={a.security}><Icon type="shield" size={16} color={C.dim}/><Text style={a.securityText}>Xác thực bảo mật bằng Firebase</Text></View>}
 </View>
}
const a=StyleSheet.create({
 importChoice:{flexDirection:'row',alignItems:'flex-start',gap:9,padding:11,borderRadius:11,borderWidth:1,borderColor:'#5D3B4A',backgroundColor:'#251C26'},importCheck:{height:23,width:23,borderRadius:6,borderWidth:1,borderColor:'#967784',alignItems:'center',justifyContent:'center'},importCheckOn:{backgroundColor:'#BB1837',borderColor:C.redLight},importCheckText:{color:C.white,fontWeight:'900'},
 card:{width:'100%',maxWidth:520,backgroundColor:'rgba(15,16,22,.95)',borderWidth:1,borderColor:'#563341',borderRadius:25,padding:28,gap:20,position:'relative',overflow:'hidden',shadowColor:'#000',shadowOpacity:.36,shadowRadius:25,shadowOffset:{width:0,height:10},elevation:10},
 compact:{paddingHorizontal:18,paddingVertical:22,borderRadius:21,gap:16},
 cardDense:{paddingVertical:14,paddingHorizontal:18,gap:10},cardShort:{paddingVertical:10,paddingHorizontal:15,gap:7,borderRadius:19},bodyShort:{gap:6},titleShort:{fontSize:24,lineHeight:28},closeShort:{width:44,height:44,borderRadius:11},importShort:{padding:8,gap:8},
 tabDense:{minHeight:38},bodyDense:{gap:9},titleDense:{fontSize:26,lineHeight:30,letterSpacing:-.6},subDense:{fontSize:13,lineHeight:18},fieldDense:{gap:3},controlDense:{minHeight:44},inputDense:{minHeight:42,paddingVertical:7},primaryDense:{minHeight:44,marginTop:0},linkDense:{minHeight:32,marginVertical:-3},
 
 topLine:{height:2,width:'26%',alignSelf:'center',backgroundColor:'#EF2347',borderRadius:2,position:'absolute',top:0},
 title:{color:C.white,fontWeight:'900',fontSize:35,lineHeight:40,letterSpacing:-1.2},sub:{color:C.muted,fontSize:15,lineHeight:22},
 header:{flexDirection:'row',alignItems:'center',gap:9},close:{width:46,height:46,alignItems:'center',justifyContent:'center',borderRadius:13,backgroundColor:'#181922',borderWidth:1,borderColor:'#45404B'},resetHeader:{flex:1,color:C.muted,fontSize:14,fontWeight:'800'},
 tabs:{flex:1,flexDirection:'row',backgroundColor:'#0B0D12',padding:4,borderRadius:13,borderWidth:1,borderColor:'#353943',position:'relative',overflow:'hidden'},
 indicator:{position:'absolute',left:4,top:4,bottom:4,borderRadius:10,backgroundColor:'#581A2B',borderWidth:1,borderColor:'#AE3653'},
 tab:{flex:1,minHeight:46,borderRadius:10,justifyContent:'center',alignItems:'center',paddingHorizontal:6},tabLabel:{fontSize:15,color:C.muted,fontWeight:'800'},
 body:{gap:15},field:{gap:7},label:{fontSize:14,color:C.text,fontWeight:'800'},
 fieldControl:{minHeight:53,backgroundColor:'#0B0D12',borderColor:'#353943',borderWidth:1,borderRadius:12,paddingLeft:13,paddingRight:5,flexDirection:'row',alignItems:'center',gap:9},
 input:{flex:1,minWidth:0,minHeight:50,paddingVertical:12,paddingRight:6,color:C.white,fontSize:16},
 show:{justifyContent:'center',alignItems:'center',width:44,minHeight:44,borderRadius:10},
 primary:{minHeight:54,justifyContent:'center',alignItems:'center',borderRadius:13,backgroundColor:'#C9183A',borderWidth:1,borderColor:'#EB4767',marginTop:2},
 primaryText:{fontSize:16,fontWeight:'900',color:C.white},
 link:{alignSelf:'flex-end',minHeight:44,justifyContent:'center',marginVertical:-6},linkText:{fontSize:14,fontWeight:'800',color:C.redLight},
 info:{borderWidth:1,borderColor:'#633448',backgroundColor:'#2B1A24',borderRadius:10,padding:12,color:C.text,fontSize:14,lineHeight:21},
 error:{backgroundColor:'#451423',borderWidth:1,borderColor:'#A53E54',borderRadius:10,padding:12,color:'#FFB1BE',fontSize:14,lineHeight:21},
 guestArea:{gap:10},divider:{height:1,backgroundColor:'#34313C'},guest:{minHeight:44,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,paddingHorizontal:5},guestText:{fontSize:14,color:C.muted,fontWeight:'700',textAlign:'center',flexShrink:1},security:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7},securityText:{color:C.dim,fontSize:12,fontWeight:'600',textAlign:'center'}
});
