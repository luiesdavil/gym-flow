import React,{useId} from 'react';
import {Platform,StyleSheet,Text,View} from 'react-native';
export const SPIDER={bg:'#080E19',side:'#0B1526',card:'#13233A',raised:'#172C46',line:'#39547A',white:'#FFF9F2',text:'#F8FAFF',muted:'#C0C9D8',dim:'#91A6BD',red:'#E91F38',redLight:'#FF6574',redDark:'#5E1424',blue:'#2264B1',blueLight:'#5CB0FF',ink:'#070B13'};
const h=React.createElement;
// Original comic-inspired vector motifs; no external images or fonts required.
export function SpiderMark({size=30,color=SPIDER.white}:{size?:number;color?:string}){
 if(Platform.OS==='web')return h('svg',{viewBox:'0 0 64 64',width:size,height:size,fill:'none','aria-hidden':true,style:{display:'block'}},
 h('path',{d:'M26 26 15 17 8 4M24 30 10 28 2 18M24 35 10 40 4 54M26 40 18 47 16 62M38 26 49 17 56 4M40 30 54 28 62 18M40 35 54 40 60 54M38 40 46 47 48 62',stroke:color,strokeWidth:3.7,strokeLinecap:'round',strokeLinejoin:'round'}),
 h('path',{d:'M32 18c-5.3 0-8 4.6-8 9.5 0 1.7.4 3.3 1.2 4.7-3.6 3.5-4.7 9.2-2.6 14.6L32 59l9.4-12.2c2.1-5.4 1-11.1-2.6-14.6.8-1.4 1.2-3 1.2-4.7 0-4.9-2.7-9.5-8-9.5Z',fill:color}),
 h('path',{d:'M29 18 32 12 35 18',stroke:color,strokeWidth:2,strokeLinecap:'round'}));
 return <View style={{width:size,height:size,alignItems:'center',justifyContent:'center'}}>{[-48,-20,20,48].map((r,i)=><View key={i} style={{position:'absolute',height:2,width:size*.88,backgroundColor:color,transform:[{rotate:r+'deg'}]}}/>)}<View style={{width:size*.34,height:size*.64,backgroundColor:color,borderRadius:size*.22}}/></View>;
}
export function NavGlyph({type,color,size=22}:{type:'dashboard'|'calendar'|'shop'|'profile';color:string;size?:number}){
 const paths={dashboard:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',calendar:'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm3-3v6m8-6v6M3 11h18M7 15h3m4 0h3',shop:'M3 10h18l-2-6H5l-2 6Zm2 0v11h14V10M9 21v-7h6v7',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21v-2c0-4 3-6 8-6s8 2 8 6v2Z'};
 if(Platform.OS==='web')return h('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:color,strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true,style:{display:'block'}},h('path',{d:paths[type]}));
 return <Text style={{fontSize:size,color,fontWeight:'800'}}>{{dashboard:'▦',calendar:'▣',shop:'▧',profile:'●'}[type]}</Text>;
}
const corners=(cx:number,cy:number,r:number,n=12)=>Array.from({length:n},(_,i)=>[cx+Math.cos(i*2*Math.PI/n)*r,cy+Math.sin(i*2*Math.PI/n)*r] as const);
function web(cx:number,cy:number,radius:number,stroke:string,opacity:number,key:string){
 const rim=corners(cx,cy,radius);
 return h('g',{key,fill:'none',stroke,strokeWidth:1.7,opacity},
 ...rim.map(([x,y],i)=>h('path',{key:'ray'+i,d:`M${cx},${cy}L${x},${y}`})),
 ...[.18,.31,.46,.63,.81,1].map((ratio,i)=>h('polygon',{key:'ring'+i,points:corners(cx,cy,radius*ratio).map(p=>p.join(',')).join(' ')})));
}
export function ComicBackdrop({variant='panel'}:{variant?:'hero'|'panel'|'product'|'sidebar'}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,''); const hero=variant==='hero',product=variant==='product';
 if(Platform.OS!=='web')return <View pointerEvents="none" style={StyleSheet.absoluteFill}><View style={{position:'absolute',backgroundColor:hero?'#98243A':'#213957',width:'60%',height:'170%',top:-120,right:0,transform:[{rotate:'-28deg'}],opacity:hero ? .68 : .28}}/><View style={{position:'absolute',backgroundColor:'#1652A0',width:'32%',height:'170%',top:-70,right:-25,transform:[{rotate:'-28deg'}],opacity:.65}}/>{[0,1,2,3].map(i=><View key={i} style={{position:'absolute',right:-40,top:i*45-20,width:240,height:1,backgroundColor:'#D9E3F0',opacity:.15,transform:[{rotate:(i*25-40)+'deg'}]}}/>)}</View>;
 const W=hero?1100:500,H=hero?390:280;
 return h('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'xMidYMid slice','aria-hidden':true,style:{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}},
 h('defs',null,
  h('pattern',{id:id+'dots',width:12,height:12,patternUnits:'userSpaceOnUse'},h('circle',{cx:3,cy:3,r:2,fill:'#070B15',opacity:.38})),
  h('pattern',{id:id+'dots2',width:10,height:10,patternUnits:'userSpaceOnUse'},h('circle',{cx:3,cy:3,r:1.35,fill:'#E5E9FF',opacity:.18})),
  h('linearGradient',{id:id+'fade',x1:'0%',x2:'100%',y1:'0%',y2:'0%'},h('stop',{offset:'0%',stopColor:'#08101F',stopOpacity:1}),h('stop',{offset:'46%',stopColor:'#08101F',stopOpacity:.95}),h('stop',{offset:'78%',stopColor:'#08101F',stopOpacity:.06}),h('stop',{offset:'100%',stopColor:'#08101F',stopOpacity:0})),
  h('linearGradient',{id:id+'blue',x1:'0%',x2:'100%',y1:'0%',y2:'100%'},h('stop',{offset:'0%',stopColor:'#173A68'}),h('stop',{offset:'100%',stopColor:'#0E1B35'}))
 ),
 hero?h('g',null,
  h('rect',{width:W,height:H,fill:'#102B4A'}),
  h('path',{d:'M480 -30H1100V390H640Z',fill:'#D9233A',stroke:'#070B13',strokeWidth:8}),
  h('path',{d:'M870 -30H1100V390H621Z',fill:'#1A52A1',stroke:'#070B13',strokeWidth:8}),
  h('path',{d:'M668 -25H712L872 390H817Z',fill:'#F4E9D7',opacity:.96,stroke:'#101522',strokeWidth:5}),
  h('rect',{x:510,y:0,width:590,height:390,fill:`url(#${id}dots)`}),
  web(956,136,430,'#08101A',.62,'hero-web'),
  web(1070,370,260,'#D9E9FF',.31,'hero-web2'),
  h('path',{d:'M530 390v-39h42v-47h27v47h36v-73h38v25h13v87zm171 0v-55h22v-17h20v-48h36v28h12v92zm108 0v-80h30v-46h35v-30h16v30h35v126zm137 0v-66h29v-17h24v-37h30v120zm106 0v-98h32v-28h30v126z',fill:'#071123',opacity:.9}),
  h('rect',{width:W,height:H,fill:`url(#${id}fade)`})
 ):h('g',null,
  h('path',{d:'M260 0H500V280H350Z',fill:product?'#BE263C':variant==='sidebar'?'#2264B1':'#173A68',opacity:product ? .55 : .42}),
  h('path',{d:'M430 0H500V280H360Z',fill:'#C92640',opacity:product ? .7 : .25}),
  h('rect',{width:W,height:H,fill:`url(#${id}dots2)`}),
  web(500,0,product?230:210,'#A5C7E8',product ? .5 : .29,'corner'),
  web(0,280,110,'#5F93CF',.18,'second')));
}
