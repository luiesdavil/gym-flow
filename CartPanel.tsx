import React from 'react';
import {Modal,Platform,Pressable,ScrollView,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import {SPIDER as C,glass} from './SpiderTheme';
import {CartIcon} from './Motion';
import {ProductArt} from './ProductArt';
type Product={id:string;name:string;detail:string;price:number};
type Props={visible:boolean;onClose:()=>void;products:Product[];cart:Record<string,number>;adjust:(id:string,delta:number)=>void;money:(value:number)=>string;onBrowse:()=>void;count:number;total:number};
export default function CartPanel({visible,onClose,products,cart,adjust,money,onBrowse,count,total}:Props){
 const {width,height}=useWindowDimensions(),mobile=width<650;
 const items=products.filter(p=>(cart[p.id]??0)>0);
 return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent accessibilityViewIsModal>
 <View style={[c.overlay,mobile&&{justifyContent:'flex-end',alignItems:'stretch',padding:10}]}>
 <Pressable accessibilityRole="button" accessibilityLabel="Đóng giỏ hàng" style={StyleSheet.absoluteFill} onPress={onClose}/>
 <View {...glass('modal')} {...(Platform.OS==='web'?{dataSet:{gfGlass:'modal',gfCartPanel:mobile?'sheet':'drawer'}}:{})} style={[c.panel,{width:mobile?'100%':420,maxHeight:height-28},mobile&&{maxHeight:height*.86,borderRadius:22}]}>
 <View style={c.header}><View style={c.icon}><CartIcon size={25}/></View><View style={{flex:1}}><Text style={c.title}>Giỏ hàng</Text><Text style={c.meta}>{count} sản phẩm</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={onClose} style={c.close}><Text style={c.closeText}>×</Text></Pressable></View>
 <ScrollView style={{flexShrink:1}} contentContainerStyle={c.list} keyboardShouldPersistTaps="handled">
 {!items.length?<View style={c.empty}><View style={c.emptyIcon}><CartIcon size={36}/></View><Text style={c.emptyTitle}>Giỏ hàng đang trống</Text><Text style={[c.meta,{textAlign:'center'}]}>Khám phá những sản phẩm minh họa trong cửa hàng.</Text><Pressable accessibilityRole="button" onPress={onBrowse} style={c.primary}><Text style={c.buttonText}>Xem sản phẩm</Text></Pressable></View>:items.map(p=><View key={p.id} style={c.item}>
 <View style={c.art}><ProductArt type={p.id} compact/></View><View style={{flex:1,minWidth:0,gap:5}}><Text style={c.name}>{p.name}</Text><Text style={c.meta}>{p.detail}</Text>{mobile&&<Text style={c.price}>{money(p.price*(cart[p.id]??0))}</Text>}<View style={c.quantity}><Pressable accessibilityRole="button" accessibilityLabel={'Giảm số lượng '+p.name} onPress={()=>adjust(p.id,-1)} style={c.step}><Text style={c.stepText}>−</Text></Pressable><Text accessibilityLabel={'Số lượng '+(cart[p.id]??0)} style={c.qty}>{cart[p.id]}</Text><Pressable accessibilityRole="button" accessibilityLabel={'Tăng số lượng '+p.name} onPress={()=>adjust(p.id,1)} style={c.step}><Text style={c.stepText}>+</Text></Pressable></View></View>{!mobile&&<Text style={c.price}>{money(p.price*(cart[p.id]??0))}</Text>}
 </View>)}
 </ScrollView>
 <View style={c.footer}><View style={c.totalRow}><Text style={c.meta}>Tạm tính</Text><Text style={c.total}>{money(total)}</Text></View><Text style={c.meta}>Giỏ hàng demo, chưa hỗ trợ thanh toán thật.</Text><Pressable accessibilityRole="button" style={c.continue} onPress={onClose}><Text style={c.buttonText}>Tiếp tục xem</Text></Pressable></View>
 </View>
 </View>
 </Modal>
}
const c=StyleSheet.create({
 overlay:{flex:1,alignItems:'flex-end',justifyContent:'center',padding:14,backgroundColor:'rgba(4,5,9,.72)'},
 panel:{borderWidth:1,borderColor:'#523442',borderRadius:24,backgroundColor:'rgba(19,20,27,.97)',overflow:'hidden',shadowColor:'#000',shadowOpacity:.5,shadowRadius:25,shadowOffset:{width:-4,height:4},elevation:20},
 header:{flexDirection:'row',alignItems:'center',gap:12,padding:17,borderBottomWidth:1,borderColor:C.line},icon:{height:47,width:47,alignItems:'center',justifyContent:'center',backgroundColor:C.redDark,borderColor:'#783348',borderWidth:1,borderRadius:13},title:{fontSize:23,fontWeight:'900',color:C.white},meta:{fontSize:14,lineHeight:21,color:C.muted},
 close:{height:44,width:44,borderRadius:11,backgroundColor:C.raised,borderColor:C.line,borderWidth:1,alignItems:'center',justifyContent:'center'},closeText:{color:C.white,fontSize:27,lineHeight:30},
 list:{padding:16,gap:10},item:{flexDirection:'row',alignItems:'center',gap:9,padding:10,backgroundColor:'#161820',borderWidth:1,borderColor:C.line,borderRadius:15},art:{width:57,height:70,alignItems:'center',justifyContent:'center',borderRadius:10,backgroundColor:'#0F1117'},name:{fontSize:15,fontWeight:'800',color:C.white},price:{fontSize:14,fontWeight:'800',color:C.redLight,flexShrink:0},quantity:{flexDirection:'row',alignItems:'center',gap:8},
 step:{width:44,height:44,borderRadius:10,borderColor:'#45414A',borderWidth:1,backgroundColor:C.raised,justifyContent:'center',alignItems:'center'},stepText:{fontSize:20,fontWeight:'800',color:C.white},qty:{minWidth:17,textAlign:'center',fontSize:15,fontWeight:'800',color:C.white,fontVariant:['tabular-nums']},
 empty:{paddingVertical:24,alignItems:'center',gap:11},emptyIcon:{width:74,height:74,borderWidth:1,borderColor:'#663142',backgroundColor:C.redDark,borderRadius:20,alignItems:'center',justifyContent:'center'},emptyTitle:{fontSize:19,fontWeight:'900',color:C.white,textAlign:'center'},primary:{minHeight:46,backgroundColor:'#C9183A',borderWidth:1,borderColor:C.red,borderRadius:12,alignItems:'center',justifyContent:'center',paddingHorizontal:16},
 footer:{borderTopWidth:1,borderColor:C.line,padding:16,gap:11,backgroundColor:'#15171D'},totalRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},total:{fontSize:24,fontWeight:'900',color:C.white,fontVariant:['tabular-nums']},continue:{minHeight:46,backgroundColor:C.raised,borderWidth:1,borderColor:'#4A3B45',borderRadius:12,alignItems:'center',justifyContent:'center'},buttonText:{fontSize:15,fontWeight:'800',color:C.white}
});
