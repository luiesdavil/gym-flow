import React from 'react';
import {ActivityIndicator,Modal,Pressable,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {SPIDER as C,SpiderMark,glass} from './SpiderTheme';
import {useReducedMotion} from './AuthForm';

type Props={visible:boolean;busy:boolean;error:string;onCancel:()=>void;onConfirm:()=>void};
export default function LogoutDialog({visible,busy,error,onCancel,onConfirm}:Props){
 const {width}=useWindowDimensions(),reduced=useReducedMotion();
 return <Modal visible={visible} transparent animationType={reduced?'none':'fade'} statusBarTranslucent onRequestClose={()=>{if(!busy)onCancel()}} accessibilityViewIsModal>
  <View style={s.overlay}>
   <Pressable accessible={false} importantForAccessibility="no" disabled={busy} onPress={onCancel} style={StyleSheet.absoluteFill}/>
   <View {...glass('modal')} style={s.panel}>
    <View style={s.icon}><SpiderMark size={29} color={C.redLight}/></View>
    <Text style={s.kicker}>SPIDERBASE / SESSION</Text>
    <Text accessibilityRole="header" style={s.title}>Bạn có chắc chắn muốn đăng xuất?</Text>
    <Text style={s.copy}>Bạn sẽ trở về màn hình đăng nhập/đăng ký. Dữ liệu đã lưu của tài khoản vẫn được giữ nguyên.</Text>
    {!!error&&<Text accessibilityLiveRegion="polite" style={s.error}>{error}</Text>}
    <View style={[s.actions,width<360&&{flexDirection:'column-reverse'}]}>
     <Pressable accessibilityRole="button" accessibilityLabel="Hủy đăng xuất" disabled={busy} accessibilityState={{disabled:busy}} onPress={onCancel} style={({pressed})=>[s.button,s.cancel,(pressed||busy)&&{opacity:.65}]}><Text style={s.buttonText}>Hủy</Text></Pressable>
     <Pressable accessibilityRole="button" accessibilityLabel="Chắc chắn, đăng xuất" disabled={busy} accessibilityState={{disabled:busy,busy}} onPress={onConfirm} style={({pressed})=>[s.button,s.confirm,(pressed||busy)&&{opacity:.65}]}>{busy?<ActivityIndicator color={C.white}/>:<Text style={s.buttonText}>Chắc chắn, đăng xuất</Text>}</Pressable>
    </View>
   </View>
  </View>
 </Modal>
}
const s=StyleSheet.create({
 overlay:{flex:1,alignItems:'center',justifyContent:'center',padding:16,backgroundColor:'rgba(4,5,9,.78)'},
 panel:{width:'100%',maxWidth:400,padding:20,gap:13,borderRadius:22,borderWidth:1,borderColor:'#8C405A',backgroundColor:'#191820',shadowColor:'#000',shadowOpacity:.45,shadowRadius:20,shadowOffset:{width:0,height:7},elevation:18},
 icon:{width:52,height:52,borderRadius:16,backgroundColor:'#321B2A',borderWidth:1,borderColor:'#82405A',alignItems:'center',justifyContent:'center'},
 kicker:{color:C.redLight,fontSize:11,fontWeight:'900',letterSpacing:1.3},title:{color:C.white,fontSize:23,lineHeight:29,fontWeight:'900'},copy:{color:C.muted,fontSize:14,lineHeight:21},error:{color:'#FF9CAD',fontSize:13,lineHeight:19},
 actions:{flexDirection:'row',gap:10,marginTop:4},button:{flex:1,minHeight:48,borderRadius:12,alignItems:'center',justifyContent:'center',paddingHorizontal:10,paddingVertical:12,borderWidth:1},cancel:{backgroundColor:'#25232D',borderColor:'#5A4A5A'},confirm:{backgroundColor:'#BD1D40',borderColor:'#ED5A75'},buttonText:{color:C.white,fontSize:14,fontWeight:'800',textAlign:'center'}
});
