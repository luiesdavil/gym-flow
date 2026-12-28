import React from 'react';
import {Platform,StatusBar,StyleSheet,Text,View} from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import {SpiderMark,SPIDER as C} from './SpiderTheme';

/** One branded loading screen for both web and Expo before session/data are ready. */
export default function StartupSplash(){
 return <View style={s.root} accessibilityLabel="Đang mở GymFlow" accessibilityLiveRegion="polite"
 onLayout={()=>{if(Platform.OS!=='web')void SplashScreen.hideAsync().catch(()=>{})}}>
 <StatusBar barStyle="light-content"/>
 <SpiderMark size={110} color={C.red}/>
 <Text style={s.name}>GYM<Text style={{color:C.red}}>FLOW</Text></Text>
 </View>
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#000000',alignItems:'center',justifyContent:'center',gap:16},name:{color:C.white,fontSize:28,fontWeight:'900',letterSpacing:-1.2}});
