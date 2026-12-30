import React,{useEffect,useState} from 'react';
import {Platform,Pressable,SafeAreaView,ScrollView,StatusBar,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {SPIDER as C,SpiderMark} from './SpiderTheme';
import {SpiderWebAccent} from './SpiderIdentity';
import {declareAge,readAgeAccess} from './age-access';

export default function AgeGate({children}:{children:React.ReactNode}){
 const [access,setAccess]=useState(readAgeAccess);
 const {width}=useWindowDimensions();
 useEffect(()=>{if(Platform.OS!=='web'&&access!=='adult')void SplashScreen.hideAsync().catch(()=>{})},[access]);
 if(access==='adult')return <>{children}</>;
 const denied=access==='denied';
 return <SafeAreaView style={s.root}><StatusBar barStyle="light-content"/><ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
 <View style={[s.card,width<380&&{padding:20}]}><SpiderWebAccent size={190} opacity={.20}/>
 <View style={s.top}><View style={s.emblem}><SpiderMark size={52} color={C.redLight}/></View><View style={s.badge}><Text style={s.badgeText}>18+</Text></View></View>
 <Text style={s.kicker}>SPIDERBASE / ACCESS CHECK</Text>
 <Text accessibilityRole="header" style={s.title}>{denied?'Truy cập chưa được phép':'Xác nhận độ tuổi'}</Text>
 <Text style={s.text}>{denied?'GymFlow chỉ dành cho người từ 18 tuổi trở lên. Vui lòng đóng trang.':'Trước khi vào GymFlow, hãy xác nhận bạn đã đủ 18 tuổi. Quy định này áp dụng cho cả khách vãng lai và thành viên, bao gồm tập luyện, cửa hàng và Spider-Sense.'}</Text>
 {!denied&&<><Pressable accessibilityRole="button" accessibilityLabel="Tôi từ 18 tuổi trở lên" onPress={()=>setAccess(declareAge(true))} style={({pressed})=>[s.primary,pressed&&{opacity:.8}]}><Text style={s.primaryText}>Tôi từ 18 tuổi trở lên →</Text></Pressable>
 <Pressable accessibilityRole="button" accessibilityLabel="Tôi chưa đủ 18 tuổi" onPress={()=>setAccess(declareAge(false))} style={({pressed})=>[s.secondary,pressed&&{opacity:.75}]}><Text style={s.secondaryText}>Tôi chưa đủ 18 tuổi</Text></Pressable></>}
 <Text style={s.note}>{denied?'Không có tài khoản hoặc dữ liệu tập luyện nào được tạo.':'Chỉ lưu lựa chọn trong phiên này. Không yêu cầu ngày sinh, giấy tờ hay đăng nhập.'}</Text>
 </View></ScrollView></SafeAreaView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#08090F'},wrap:{flexGrow:1,alignItems:'center',justifyContent:'center',padding:16},
 card:{width:'100%',maxWidth:460,overflow:'hidden',padding:28,borderRadius:24,borderWidth:1,borderColor:'#613044',backgroundColor:'#14151D',gap:15},
 top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},emblem:{height:78,width:78,borderRadius:25,backgroundColor:'#30111E',borderWidth:1,borderColor:'#753049',alignItems:'center',justifyContent:'center'},
 badge:{paddingHorizontal:13,paddingVertical:7,borderWidth:1,borderRadius:18,borderColor:C.red,backgroundColor:'#35141E'},badgeText:{color:C.redLight,fontWeight:'900',fontSize:16},
 kicker:{fontSize:11,letterSpacing:2.1,fontWeight:'900',color:C.redLight},title:{fontWeight:'900',fontSize:30,lineHeight:35,color:C.white},
 text:{fontSize:15,lineHeight:23,color:C.muted},primary:{minHeight:52,justifyContent:'center',alignItems:'center',backgroundColor:'#C9183A',borderRadius:13,padding:12},primaryText:{fontSize:15,fontWeight:'900',color:C.white,textAlign:'center'},
 secondary:{minHeight:48,justifyContent:'center',alignItems:'center',borderRadius:13,padding:10,borderWidth:1,borderColor:'#50515F'},secondaryText:{color:C.muted,fontWeight:'700',fontSize:14,textAlign:'center'},
 note:{color:C.dim,fontSize:12,lineHeight:18}
});
