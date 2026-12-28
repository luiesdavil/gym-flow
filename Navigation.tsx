import React from 'react';
import {Platform,Pressable,StyleSheet,Text,View} from 'react-native';
import {SPIDER as C,SpiderMark,NavGlyph,glass} from './SpiderTheme';
import {CartIcon} from './Motion';

export type Screen='dashboard'|'calendar'|'shop'|'profile';
const tabs:{key:Screen;label:string}[]=[
 {key:'dashboard',label:'Tổng quan'},{key:'calendar',label:'Lịch tập'},
 {key:'shop',label:'Sản phẩm'},{key:'profile',label:'Hồ sơ'},
];
type Props={screen:Screen;onNavigate:(screen:Screen)=>void};
function Links({screen,onNavigate,mobile=false}:Props&{mobile?:boolean}){
 return <View {...(Platform.OS==='web'?{role:'navigation' as const}:{})} accessibilityLabel="Điều hướng chính" style={mobile?n.mobileLinks:n.links}>
 {tabs.map(tab=>{const active=tab.key===screen;return <Pressable key={tab.key} accessibilityRole="button" accessibilityLabel={tab.label} accessibilityState={{selected:active}} onPress={()=>onNavigate(tab.key)} style={({pressed})=>[n.link,mobile&&n.mobileLink,active&&n.active,pressed&&{opacity:.78}]} {...(Platform.OS==='web'?{dataSet:{gfNavTab:active?'active':'idle'},'aria-current':active?'page':undefined}:{})}>
 <NavGlyph type={tab.key} color={active?C.white:C.muted} size={21}/>
 <Text style={[n.label,mobile&&n.mobileLabel,active&&n.labelActive]}>{tab.label}</Text>
 {active&&<View accessible={false} style={[n.indicator,mobile&&n.mobileIndicator]}/>}
 </Pressable>})}
 </View>
}
export function Navigation({screen,onNavigate,wide,name,count,onCart,cartOpen}:Props&{wide:boolean;name:string;count:number;onCart:()=>void;cartOpen:boolean}){
 return <View style={[n.topContainer,!wide&&n.compactContainer]}>
 <View {...glass('sidebar')} style={[n.bar,!wide&&n.compactBar]}>
 <Pressable onPress={()=>onNavigate('dashboard')} accessibilityRole="button" accessibilityLabel="GymFlow - về tổng quan" style={({pressed})=>[n.brand,pressed&&{opacity:.8}]}>
 <View style={n.mark}><SpiderMark size={29} color={C.red}/></View><Text style={n.brandText}>GYM<Text style={n.brandAccent}>FLOW</Text></Text>
 </Pressable>
 {wide&&<Links screen={screen} onNavigate={onNavigate}/>}
 <View style={n.actions}>
 <Pressable accessibilityRole="button" accessibilityLabel={'Giỏ hàng, '+count+' sản phẩm'} accessibilityState={{expanded:cartOpen}} style={({pressed})=>[n.action,pressed&&{opacity:.72}]} onPress={onCart}>
 <CartIcon size={23}/>{count>0&&<View accessible={false} style={n.badge}><Text style={n.badgeText}>{count>99?'99+':count}</Text></View>}
 </Pressable>
 <Pressable accessibilityRole="button" accessibilityLabel={'Hồ sơ cá nhân: '+name} onPress={()=>onNavigate('profile')} style={({pressed})=>[n.avatar,pressed&&{opacity:.78}]}>
 <Text style={n.initial}>{name.trim().slice(0,1).toUpperCase()||'G'}</Text>
 </Pressable>
 </View>
 </View>
 </View>
}
export function MobileNavigation(props:Props){
 return <View style={n.dockOuter}><View {...glass('sidebar')} style={n.dock}><Links {...props} mobile/></View></View>
}
const n=StyleSheet.create({
 topContainer:{paddingTop:16,paddingHorizontal:24,paddingBottom:6,zIndex:10},
 compactContainer:{paddingTop:8,paddingHorizontal:12,paddingBottom:4},
 bar:{width:'100%',maxWidth:1440,alignSelf:'center',minHeight:72,paddingHorizontal:16,paddingVertical:10,borderColor:'rgba(243,228,238,.17)',borderWidth:1,borderRadius:22,backgroundColor:'rgba(17,18,24,.88)',flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:14},
 compactBar:{minHeight:62,paddingHorizontal:10,paddingVertical:7,borderRadius:18,gap:8},
 brand:{minHeight:44,flexDirection:'row',alignItems:'center',gap:9,flexShrink:0},
 mark:{width:43,height:43,borderRadius:13,borderWidth:1,borderColor:'#5C2D3F',backgroundColor:'#281620',alignItems:'center',justifyContent:'center'},
 brandText:{fontSize:21,fontWeight:'900',letterSpacing:-1.1,color:C.white},brandAccent:{color:C.red},
 links:{flexDirection:'row',alignItems:'center',padding:5,gap:5,borderRadius:17,borderWidth:1,borderColor:'#303039',backgroundColor:'rgba(8,9,12,.66)'},
 link:{minHeight:46,paddingHorizontal:14,paddingVertical:9,borderRadius:12,borderWidth:1,borderColor:'transparent',alignItems:'center',justifyContent:'center',flexDirection:'row',gap:8,position:'relative'},
 active:{backgroundColor:'#36202A',borderColor:'#8D3650'},
 label:{fontSize:14,fontWeight:'700',color:C.muted},labelActive:{color:C.white,fontWeight:'800'},
 indicator:{position:'absolute',height:2,width:26,bottom:2,backgroundColor:C.redLight,borderRadius:3,alignSelf:'center'},
 actions:{flexDirection:'row',alignItems:'center',gap:9,flexShrink:0},
 action:{height:46,width:46,borderRadius:13,borderWidth:1,borderColor:'#47414A',backgroundColor:'#22242C',alignItems:'center',justifyContent:'center',position:'relative'},
 badge:{position:'absolute',top:-5,right:-5,minWidth:18,height:18,paddingHorizontal:3,borderRadius:10,backgroundColor:'#C9183A',borderWidth:1.5,borderColor:C.bg,alignItems:'center',justifyContent:'center'},
 badgeText:{fontSize:10,fontWeight:'900',color:C.white},
 avatar:{height:44,width:44,borderRadius:14,alignItems:'center',justifyContent:'center',borderColor:'#8F3B51',borderWidth:1,backgroundColor:'#361722'},
 initial:{fontSize:17,fontWeight:'900',color:C.white},
 dockOuter:{paddingHorizontal:12,paddingTop:5,paddingBottom:10,zIndex:10},dock:{borderWidth:1,borderColor:'rgba(243,228,238,.17)',borderRadius:19,backgroundColor:'rgba(17,18,24,.94)',padding:5},
 mobileLinks:{flexDirection:'row',alignItems:'center',gap:3},mobileLink:{flex:1,minWidth:0,minHeight:58,paddingHorizontal:2,paddingVertical:7,flexDirection:'column',gap:4},mobileLabel:{fontSize:11},mobileIndicator:{width:18,bottom:1}
});
