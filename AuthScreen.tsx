import React from 'react';
import {Image,KeyboardAvoidingView,Platform,SafeAreaView,ScrollView,StatusBar,StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import AuthForm from './AuthForm';
import {SPIDER as C,SpiderMark,SpinSpider,TechStyles} from './SpiderTheme';
import type {FirebaseUser} from './firebase-auth';

type Props={onSignedIn:(user:FirebaseUser,registered:boolean)=>void;onGuest:()=>void};

/** Cinematic composition shared by web and Expo; the mobile form is never behind the artwork. */
export default function AuthScreen({onSignedIn,onGuest}:Props){
 const {width,height}=useWindowDimensions(),wide=width>=940,compact=width<480,dense=wide?height<850:height<870;
 const storyHeight=Math.max(310,Math.min(height-(dense?32:80),620));
 const logoSize=Math.max(116,Math.min(236,height*(dense?.29:.27)));
 return <SafeAreaView style={s.root}><TechStyles/><StatusBar barStyle="light-content"/>
 <Image accessible={false} importantForAccessibility="no" source={wide?require('./assets/auth-city-desktop.jpg'):require('./assets/auth-city-mobile.jpg')} resizeMode="cover" style={s.city}/>
 <View pointerEvents="none" style={s.scrim} {...(Platform.OS==='web'?{dataSet:{gfAuthScrim:wide?'wide':'mobile'}}:{})}/>
 <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
 <ScrollView style={{flex:1}} contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS==='ios'?'interactive':'on-drag'} contentContainerStyle={[s.scroll,wide&&{paddingHorizontal:44,paddingVertical:dense?12:24},compact&&{paddingHorizontal:14,paddingVertical:dense?10:14}]}>
 <View style={[s.content,wide&&s.desktopContent,!wide&&{maxWidth:540}]}>
 {wide?<View style={[s.story,{height:storyHeight}]}>
   <View style={s.brand}><View style={s.brandMark}><SpiderMark size={32} color={C.red}/></View><Text style={s.logotype}>GYM<Text style={{color:C.red}}>FLOW</Text></Text></View>
   <View style={[s.emblem,{marginVertical:dense?5:16,minHeight:logoSize+12}]}><SpinSpider size={logoSize}/></View>
   <View style={s.mottoArea}><Text style={[s.motto,{fontSize:Math.min(dense?58:76,Math.max(44,width*.054)),lineHeight:Math.min(dense?58:73,Math.max(44,width*.053))}]} testID="auth-motto">NEVER<Text style={s.mottoRed}>{'\n'}GIVE UP.</Text></Text>{!dense&&<Text style={s.heroCopy}>Mỗi buổi tập. Một bước tiến.</Text>}</View>
 </View>:<View style={[s.mobileStory,compact&&{paddingHorizontal:4}]}>
   <View style={{flex:1,minWidth:0,gap:8}}><View style={s.brand}><View style={s.mobileMark}><SpiderMark size={25} color={C.red}/></View><Text style={[s.logotype,{fontSize:21}]}>GYM<Text style={{color:C.red}}>FLOW</Text></Text></View><Text style={[s.mobileMotto,compact&&{fontSize:28,lineHeight:31}]}>NEVER <Text style={s.mottoRed}>GIVE UP.</Text></Text></View>
   <View style={[s.mobileEmblem,dense&&{minHeight:74}]}><SpinSpider size={dense?62:compact?78:94}/></View>
 </View>}
 <View style={[s.formColumn,wide&&{maxWidth:490},!wide&&{maxWidth:520}]}><AuthForm onSignedIn={onSignedIn} onGuest={onGuest} compact={!wide} dense={dense}/></View>
 </View>
 </ScrollView></KeyboardAvoidingView>
 </SafeAreaView>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:'#08090D'},
 city:{position:"absolute",top:0,left:0,right:0,bottom:0,width:'100%',height:'100%'},
 scrim:{position:"absolute",top:0,left:0,right:0,bottom:0,backgroundColor:'rgba(0,0,0,.62)'},
 scroll:{flexGrow:1,alignItems:'center',justifyContent:'center',paddingHorizontal:24,paddingVertical:28},
 content:{width:'100%',maxWidth:1250,gap:20,alignItems:'center',justifyContent:'center'},
 desktopContent:{flexDirection:'row',alignItems:'center',gap:52},
 story:{flex:1,minWidth:0,justifyContent:'space-between',paddingVertical:8,paddingHorizontal:12},
 brand:{flexDirection:'row',alignItems:'center',gap:12},
 brandMark:{height:50,width:50,borderRadius:16,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#9A3349',backgroundColor:'rgba(18,7,12,.8)'},
 logotype:{color:C.white,fontSize:27,fontWeight:'900',letterSpacing:-1.5},
 emblem:{flex:1,alignItems:'center',justifyContent:'center',minHeight:145,marginVertical:10},
 mottoArea:{gap:13},motto:{fontSize:76,lineHeight:73,fontWeight:'900',letterSpacing:-3.4,color:C.white,textShadowColor:'#000',textShadowRadius:12,textShadowOffset:{width:0,height:3}},mottoRed:{color:C.redLight},heroCopy:{fontSize:18,lineHeight:25,color:C.text,fontWeight:'600',textShadowColor:'#000',textShadowRadius:8,textShadowOffset:{width:0,height:2}},
 mobileStory:{width:'100%',maxWidth:520,paddingVertical:6,paddingHorizontal:10,gap:10,flexDirection:'row',alignItems:'center'},mobileMark:{width:36,height:36,borderRadius:11,backgroundColor:'rgba(18,7,12,.8)',borderWidth:1,borderColor:'#9A3349',alignItems:'center',justifyContent:'center'},mobileMotto:{fontSize:32,lineHeight:36,fontWeight:'900',letterSpacing:-1.1,color:C.white,textShadowColor:'#000',textShadowOffset:{width:0,height:2},textShadowRadius:9},mobileEmblem:{width:86,minHeight:92,alignItems:'center',justifyContent:'center'},
 formColumn:{width:'100%',maxWidth:520,flexShrink:0,alignItems:'center'}
});
