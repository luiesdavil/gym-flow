import React from 'react';
import {StyleSheet,Text,View,useWindowDimensions} from 'react-native';
import Svg,{Circle,Path,Rect} from 'react-native-svg';
import {SPIDER as C,SpiderMark} from './SpiderTheme';
import type {Screen} from './Navigation';

type Identity='hq'|'training'|'gear'|'profile'|'base';
const IDENTITIES:Record<Screen,{kind:Identity;label:string;code:string}>={
 dashboard:{kind:'hq',label:'SPIDER HQ',code:'01'},
 calendar:{kind:'training',label:'HERO TRAINING',code:'02'},
 shop:{kind:'gear',label:'GEAR LAB',code:'03'},
 about:{kind:'base',label:'SPIDERBASE',code:'05'},
 profile:{kind:'profile',label:'IDENTITY FILE',code:'04'}
};

// Original decorative vector motifs. Nothing animates or tracks the cursor.
export const SpiderWebAccent=React.memo(function SpiderWebAccent({size=140,opacity=.43}:{size?:number;opacity?:number}){
 return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={{position:'absolute',right:0,top:0,opacity}}>
  <Svg width={size} height={size} viewBox="0 0 140 140" accessible={false}>
   <Path d="M140 0L0 0M140 0L4 39M140 0L20 77M140 0L55 116M140 0L100 137M140 0V140" stroke={C.redLight} strokeWidth={1} fill="none"/>
   <Path d="M117 0Q116 7 108 9Q116 15 110 20Q123 22 120 27Q132 28 140 25M92 0Q90 14 76 18Q90 27 83 37Q105 44 100 55Q120 60 140 50M65 0Q61 22 45 27Q64 41 59 54Q87 67 80 82Q110 89 140 77M35 0Q32 28 13 36Q39 55 36 68Q68 87 57 113Q97 122 140 111" stroke={C.redLight} strokeWidth={.85} fill="none"/>
  </Svg>
 </View>;
});
export const SignatureGlyph=React.memo(function SignatureGlyph({kind,size=56}:{kind:Identity;size?:number}){
 const color=C.redLight;
 return <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[s.glyph,{width:size,height:size}]}>
  <Svg width={size} height={size} viewBox="0 0 64 64" accessible={false}>
   {kind==='hq'?<><Circle cx={32} cy={32} r={27} stroke={color} strokeWidth={1.2} opacity={.7} fill="none"/><Path d="M32 5V59M5 32H59M12 12L52 52M12 52L52 12M32 15Q37 22 44 20Q43 28 49 32Q43 37 44 44Q37 43 32 49Q27 43 20 44Q21 37 15 32Q21 27 20 20Q27 21 32 15Z" fill="none" stroke={color} strokeWidth={.85} opacity={.6}/></>:
   kind==='training'?<><Path d="M9 7l7 12-10-1 5 13-8 3 13 9-7 12M55 7l-7 12 10-1-5 13 8 3-13 9 7 12" stroke={color} fill="none" strokeWidth={1.8} strokeLinejoin="round"/><Circle cx={32} cy={32} r={22} fill="none" stroke={color} opacity={.3} strokeDasharray="3 4"/></>:
   kind==='base'?<><Path d="M32 4 59 19v26L32 60 5 45V19Z M32 4v56M5 19l54 26M59 19 5 45" fill="none" stroke={color} strokeWidth="1.2" opacity={.65}/><Path d="M32 17 46 25v14l-14 8-14-8V25Z" fill="none" stroke={color} strokeWidth="1.5"/></>:kind==='gear'?<><Path d="M6 20V6h14M44 6h14v14M58 44v14H44M20 58H6V44M7 32h8M49 32h8M32 7v8M32 49v8" stroke={color} strokeWidth={1.7} fill="none" strokeLinecap="round"/><Circle cx={32} cy={32} r={22} fill="none" stroke={color} opacity={.4} strokeDasharray="3 5"/></>:
   <><Rect x={5} y={11} width={54} height={42} rx={8} stroke={color} strokeWidth={1.3} fill="none"/><Path d="M8 21h10M8 43h10M46 21h10M46 43h10M9 50h46M44 11l15 15" stroke={color} strokeWidth={1.1} opacity={.65} fill="none"/></>}
  </Svg>
  <View style={s.mark}><SpiderMark size={size*.46} color={color}/></View>
 </View>;
});
export function SpiderPageHeader({screen,title}:{screen:Screen;title:string}){
 const {width}=useWindowDimensions(),wide=width>=900,id=IDENTITIES[screen];
 return <View style={s.header}>
  <View style={{flex:1,minWidth:0,gap:4}}>
   <View style={s.kicker}><View style={s.dot}/><Text style={s.eyebrow}>{id.label}</Text><Text style={s.code}>/ {id.code}</Text></View>
   <Text accessibilityRole="header" style={[s.title,!wide&&{fontSize:29,lineHeight:36}]}>{title}</Text>
  </View>
  <View style={[s.signature,!wide&&{padding:6}]}><SignatureGlyph kind={id.kind} size={wide?58:47}/></View>
 </View>;
}
const s=StyleSheet.create({
 header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12,minHeight:72,paddingBottom:4,borderBottomWidth:1,borderBottomColor:'#432A37'},
 kicker:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:7},dot:{height:7,width:7,borderRadius:4,backgroundColor:C.redLight},
 eyebrow:{color:C.redLight,fontSize:11,lineHeight:16,fontWeight:'900',letterSpacing:1.3},code:{color:C.dim,fontSize:11,fontWeight:'700'},
 title:{color:C.white,fontSize:36,lineHeight:44,fontWeight:'900',letterSpacing:-1.2},
 signature:{backgroundColor:'#20151E',borderWidth:1,borderColor:'#5C3445',borderRadius:15,padding:8,flexShrink:0},
 glyph:{position:'relative',alignItems:'center',justifyContent:'center'},mark:{position:'absolute',alignItems:'center',justifyContent:'center'}
});
