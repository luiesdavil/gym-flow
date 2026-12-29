import React,{useMemo,useState} from 'react';
import {Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import {SPIDER as C,glass} from './SpiderTheme';
import {
 type Journal,type JournalEntry,type PersonalRecord,exerciseNameFromTask,exerciseKey,isJournalDay,
 journalDayStats,journalEntryId,personalRecords,removeJournalEntry,saveJournalEntry,validateJournalDraft
} from './journal';

type Props={
 day:string;
 journal:Journal;
 onChange:(update:(prev:Journal)=>Journal)=>void;
 tasks:Array<{id:string;title:string;done:boolean}>;
};
type Draft={exercise:string;sets:string;reps:string;kg:string;taskId?:string};
type Edit={id:string;draft:Draft};
const empty:Draft={exercise:'',sets:'',reps:'',kg:''};
const dayLabel=(day:string)=>day.split('-').reverse().join('/');
const number=(value:number)=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(value);
const recordLabel=(r:PersonalRecord)=>r.kg>0?`${number(r.kg)} kg · ${number(r.reps)} reps`:`${number(r.reps)} reps`;

function Action({label,onPress,primary=false,disabled=false,accessibilityLabel}:{
 label:string;onPress:()=>void;primary?:boolean;disabled?:boolean;accessibilityLabel?:string
}){
 return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel||label} accessibilityState={{disabled}}
  disabled={disabled} onPress={onPress} style={({pressed})=>[s.action,primary&&s.actionPrimary,disabled&&{opacity:.5},pressed&&{opacity:.75}]}>
  <Text style={[s.actionText,primary&&{color:C.white}]}>{label}</Text>
 </Pressable>;
}

function Editor({draft,onDraft,onSave,onCancel,error,editing=false}:{
 draft:Draft;onDraft:(draft:Draft)=>void;onSave:()=>void;onCancel?:()=>void;error?:string;editing?:boolean
}){
 const changeName=(exercise:string)=>{
  if(exerciseKey(exercise)===exerciseKey(draft.exercise))onDraft({...draft,exercise});
  else{const {taskId:_,...rest}=draft;onDraft({...rest,exercise})}
 };
 return <View style={s.editor}>
  <View style={s.field}>
   <Text style={s.label}>Tên bài tập</Text>
   <TextInput accessibilityLabel={editing?'Tên bài tập khi sửa':'Tên bài tập nhật ký'} value={draft.exercise} onChangeText={changeName} maxLength={100}
    placeholder="VD: Bench Press" placeholderTextColor={C.dim} style={s.input} returnKeyType="next"/>
  </View>
  <View style={s.fields}>
   <View style={s.numeric}>
    <Text style={s.label}>Số set</Text>
    <TextInput accessibilityLabel={editing?'Số set khi sửa':'Số set thực tế'} style={s.input} keyboardType="number-pad" value={draft.sets} onChangeText={sets=>onDraft({...draft,sets})} maxLength={3} placeholder="3" placeholderTextColor={C.dim}/>
   </View>
   <View style={s.numeric}>
    <Text style={s.label}>Reps / set</Text>
    <TextInput accessibilityLabel={editing?'Reps khi sửa':'Reps mỗi set'} style={s.input} keyboardType="number-pad" value={draft.reps} onChangeText={reps=>onDraft({...draft,reps})} maxLength={4} placeholder="10" placeholderTextColor={C.dim}/>
   </View>
   <View style={s.numeric}>
    <Text style={s.label}>Tạ (kg)</Text>
    <TextInput accessibilityLabel={editing?'Mức tạ khi sửa':'Mức tạ kg'} style={s.input} keyboardType="decimal-pad" value={draft.kg} onChangeText={kg=>onDraft({...draft,kg})} maxLength={7} placeholder="20" placeholderTextColor={C.dim}/>
   </View>
  </View>
  <Text style={s.caption}>Nhập 0 kg nếu không dùng tạ. Khác mức tạ hoặc reps thì thêm dòng riêng.</Text>
  {!!error&&<Text style={s.error} accessibilityRole="alert" accessibilityLiveRegion="polite">{error}</Text>}
  <View style={s.editorActions}>
   {!!onCancel&&<Action label="Hủy sửa" onPress={onCancel}/>}
   <Action primary label={editing?'Lưu thay đổi':'+ Ghi nhận bài tập'} onPress={onSave}/>
  </View>
 </View>;
}

export default function WorkoutJournal({day,journal,onChange,tasks}:Props){
 const [drafts,setDrafts]=useState<Record<string,Draft>>({});
 const [edits,setEdits]=useState<Record<string,Edit|undefined>>({});
 const [errors,setErrors]=useState<Record<string,string>>({});
 const [notice,setNotice]=useState<{day:string;text:string}|null>(null);
 const [confirm,setConfirm]=useState<{day:string;id:string}|null>(null);
 const [expandedTasks,setExpandedTasks]=useState(false),[expandedRecords,setExpandedRecords]=useState(false);
 const draft=drafts[day]??empty,edit=edits[day],rows=journal[day]??[];
 const stats=useMemo(()=>journalDayStats(rows),[rows]);
 const records=useMemo(()=>personalRecords(journal),[journal]);
 const recordMap=useMemo(()=>new Map(records.map(record=>[record.key,record])),[records]);
 const choices=useMemo(()=>{
  const seen=new Set<string>();return tasks.map(task=>({id:task.id,exercise:exerciseNameFromTask(task.title)||task.title.trim()})).filter(task=>{
   const key=exerciseKey(task.exercise);if(!key||seen.has(key))return false;seen.add(key);return true;
  });
 },[tasks]);
 function errorFor(key:string,error:string){setErrors(prev=>({...prev,[key]:error}))}
 function updateDraft(next:Draft){setDrafts(prev=>({...prev,[day]:next}));errorFor(day,'');setNotice(null)}
 function updateEdit(next:Draft){if(!edit)return;setEdits(prev=>({...prev,[day]:{id:edit.id,draft:next}}));errorFor(day+':edit','')}
 function choose(task:{id:string;exercise:string}){updateDraft({...draft,exercise:task.exercise.slice(0,100),taskId:task.id})}
 function custom(){const {taskId:_,...rest}=draft;updateDraft({...rest,exercise:''})}
 function save(isEdit:boolean){
  if(!isJournalDay(day))return;
  const current=isEdit?edit?.draft:draft;
  if(!current)return;
  if(isEdit&&!rows.some(row=>row.id===edit!.id)){errorFor(day+':edit','Bài tập đã thay đổi trên thiết bị khác. Hãy thử lại.');return}
  const validation=validateJournalDraft(current);
  if(!validation.ok){errorFor(isEdit?day+':edit':day,validation.error);return}
  const entry:JournalEntry={id:isEdit?edit!.id:journalEntryId(),...validation.entry,...(current.taskId?{taskId:current.taskId}:{})};
  onChange(prev=>saveJournalEntry(prev,day,entry,isEdit));
  if(isEdit){setEdits(prev=>({...prev,[day]:undefined}));errorFor(day+':edit','')}
  else{setDrafts(prev=>({...prev,[day]:empty}));errorFor(day,'')}
  setNotice({day,text:isEdit?'Đã cập nhật bài tập.':'Đã ghi nhận bài tập thực tế.'});
 }
 function startEdit(row:JournalEntry){
  setConfirm(null);setNotice(null);
  setEdits(prev=>({...prev,[day]:{id:row.id,draft:{exercise:row.exercise,sets:String(row.sets),reps:String(row.reps),kg:String(row.kg),...(row.taskId?{taskId:row.taskId}:{})}}}));
  errorFor(day+':edit','');
 }
 function cancelEdit(){setEdits(prev=>({...prev,[day]:undefined}));errorFor(day+':edit','')}
 function remove(row:JournalEntry){onChange(prev=>removeJournalEntry(prev,day,row.id));setConfirm(null);if(edit?.id===row.id)cancelEdit();setNotice({day,text:'Đã xóa dòng nhật ký.'})}
 return <View {...glass('panel')} style={s.card}>
  <View style={s.head}>
   <View style={{flex:1,minWidth:0,gap:3}}>
    <Text style={s.title}>Nhật ký tập luyện</Text>
    <Text style={s.caption}>Ghi lại set, reps và mức tạ thực tế · {dayLabel(day)}</Text>
   </View>
   <View style={s.dateChip}><Text style={s.dateText}>{rows.length} dòng</Text></View>
  </View>
  <View style={s.statRow}>
   {[['Tổng set',stats.sets],['Tổng reps',stats.reps],['Khối lượng (kg)',stats.volume]].map(([label,value])=>
    <View style={s.stat} key={String(label)}><Text style={s.statLabel}>{label}</Text><Text style={s.statValue} numberOfLines={1} adjustsFontSizeToFit>{number(Number(value))}</Text></View>)}
  </View>
  <Text style={s.section}>Ghi bài tập</Text>
  {choices.length>0&&<View style={s.choices}>
   <Text style={s.caption}>Chọn nhanh từ lịch của ngày này</Text>
   <View style={s.chips}>
    {(expandedTasks?choices:choices.slice(0,6)).map(task=>{
     const active=task.id===draft.taskId;
     return <Pressable key={task.id} accessibilityRole="button" accessibilityLabel={'Chọn '+task.exercise} accessibilityState={{selected:active}}
      onPress={()=>choose(task)} style={[s.chip,active&&s.selected]}><Text style={[s.chipText,active&&{color:C.white}]}>{task.exercise}</Text></Pressable>
    })}
    <Pressable accessibilityRole="button" onPress={custom} style={s.chip}><Text style={s.chipText}>+ Bài khác</Text></Pressable>
   </View>
   {choices.length>6&&<Action label={expandedTasks?'Thu gọn bài tập':'Xem tất cả bài tập'} onPress={()=>setExpandedTasks(v=>!v)}/>}
  </View>}
  <Editor draft={draft} onDraft={updateDraft} onSave={()=>save(false)} error={errors[day]}/>
  {notice?.day===day&&<Text style={s.success} accessibilityLiveRegion="polite">{notice.text}</Text>}
  <View style={s.sectionHead}>
   <Text style={s.section}>Lịch sử ngày {dayLabel(day)}</Text>
   <Text style={s.caption}>{rows.length} dòng</Text>
  </View>
  {rows.length===0?<View style={s.empty}>
   <Text style={s.emptyTitle}>Chưa có bài tập đã ghi.</Text>
   <Text style={s.caption}>Chọn bài trong lịch hoặc nhập một bài riêng để bắt đầu theo dõi.</Text>
  </View>:rows.map((row,i)=>{
   const pr=recordMap.get(exerciseKey(row.exercise));
   const isPR=!!pr&&pr.date===day&&pr.kg===row.kg&&pr.reps===row.reps;
   const deleting=confirm?.day===day&&confirm.id===row.id;
   return <View key={row.id} style={s.entry}>
    <View style={s.entryHead}>
     <View style={s.entryIndex}><Text style={s.entryIndexText}>{String(i+1).padStart(2,'0')}</Text></View>
     <View style={s.entryBody}>
      <Text style={s.entryName}>{row.exercise}</Text>
      <Text style={s.entryDetail}>{number(row.sets)} set × {number(row.reps)} reps · {number(row.kg)} kg</Text>
      {isPR&&<Text style={s.prBadge}>PR · {recordLabel(pr!)}</Text>}
     </View>
    </View>
    {edit?.id===row.id?<Editor editing draft={edit.draft} onDraft={updateEdit} onSave={()=>save(true)} onCancel={cancelEdit} error={errors[day+':edit']}/>:deleting?<View style={s.editor}>
     <Text style={s.error}>Xóa dòng này khỏi nhật ký? Kỷ lục sẽ được tính lại.</Text>
     <View style={s.editorActions}><Action label="Hủy" onPress={()=>setConfirm(null)}/><Action label="Xác nhận xóa" primary onPress={()=>remove(row)}/></View>
    </View>:<View style={s.entryActions}><Action label="Sửa" accessibilityLabel={'Sửa nhật ký '+row.exercise} onPress={()=>startEdit(row)}/><Action label="Xóa" accessibilityLabel={'Xóa nhật ký '+row.exercise} onPress={()=>{setConfirm({day,id:row.id});if(edit?.id===row.id)cancelEdit()}}/></View>}
   </View>
  })}
  {edit&&!rows.some(row=>row.id===edit.id)&&<View style={s.empty}><Text style={s.error}>Dòng đang sửa không còn trong nhật ký.</Text><Action label="Đóng bản nháp sửa" onPress={cancelEdit}/></View>}
  <View style={s.divider}/>
  <View style={s.sectionHead}><Text style={s.section}>Kỷ lục cá nhân (PR)</Text><Text style={s.caption}>{records.length} bài</Text></View>
  <Text style={s.caption}>Mức tạ cao nhất đã ghi theo tên bài tập. Bài không dùng tạ hiển thị reps cao nhất trong một set.</Text>
  {records.length===0?<Text style={s.caption}>Kỷ lục sẽ cập nhật khi bạn ghi nhật ký.</Text>:
   (expandedRecords?records:records.slice(0,4)).map(record=><View style={s.record} key={record.key}>
    <View style={s.recordMark}><Text style={s.entryIndexText}>PR</Text></View>
    <View style={{flex:1,minWidth:0}}><Text style={s.entryName}>{record.exercise}</Text><Text style={s.caption}>{dayLabel(record.date)}</Text></View>
    <View style={s.recordValue}><Text style={s.recordKg}>{record.kg>0?number(record.kg)+' kg':number(record.reps)+' reps'}</Text>{record.kg>0&&<Text style={s.caption}>{number(record.reps)} reps</Text>}</View>
   </View>)}
  {records.length>4&&<Action label={expandedRecords?'Thu gọn kỷ lục':'Xem tất cả kỷ lục'} onPress={()=>setExpandedRecords(v=>!v)}/>}
 </View>;
}
const s=StyleSheet.create({
 card:{padding:18,gap:14,borderWidth:1,borderColor:'rgba(238,35,71,.27)',borderRadius:18,backgroundColor:'rgba(19,20,27,.94)',minWidth:0},
 head:{flexDirection:'row',gap:8,alignItems:'flex-start'},
 title:{fontSize:23,lineHeight:29,fontWeight:'900',color:C.white,letterSpacing:-.5},
 section:{fontSize:17,lineHeight:24,fontWeight:'800',color:C.white,flexShrink:1},
 sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
 caption:{fontSize:13,lineHeight:19,color:C.muted,fontWeight:'500'},
 dateChip:{borderWidth:1,borderColor:'#71374A',borderRadius:9,backgroundColor:'#2A1621',paddingHorizontal:9,paddingVertical:7},
 dateText:{color:C.redLight,fontSize:13,fontWeight:'800'},
 statRow:{flexDirection:'row',gap:7},
 stat:{flex:1,minWidth:0,borderWidth:1,borderColor:'#3B303D',backgroundColor:'#161820',borderRadius:11,paddingHorizontal:8,paddingVertical:10,gap:4},
 statLabel:{color:C.muted,fontSize:12,fontWeight:'600'},
 statValue:{color:C.white,fontSize:20,fontWeight:'900'},
 choices:{gap:8},
 chips:{flexDirection:'row',flexWrap:'wrap',gap:7},
 chip:{paddingHorizontal:10,minHeight:44,borderWidth:1,borderColor:'#45323F',borderRadius:10,backgroundColor:'#1D1B23',justifyContent:'center',maxWidth:'100%'},
 selected:{borderColor:C.red,backgroundColor:C.redDark},
 chipText:{color:C.muted,fontSize:14,fontWeight:'700'},
 editor:{padding:12,gap:11,borderRadius:13,borderWidth:1,borderColor:'#473441',backgroundColor:'#101117'},
 field:{gap:5},
 fields:{flexDirection:'row',gap:6},
 numeric:{flex:1,minWidth:0,gap:5},
 label:{fontSize:13,lineHeight:18,fontWeight:'700',color:C.text},
 input:{minWidth:0,minHeight:46,borderRadius:9,borderWidth:1,borderColor:C.line,paddingHorizontal:9,paddingVertical:9,color:C.white,backgroundColor:'#0A0B0F',fontSize:16},
 editorActions:{flexDirection:'row',justifyContent:'flex-end',alignItems:'center',flexWrap:'wrap',gap:8},
 action:{minHeight:44,minWidth:44,justifyContent:'center',alignItems:'center',paddingHorizontal:12,paddingVertical:9,borderRadius:9,borderWidth:1,borderColor:'#56404A',backgroundColor:'#22232C'},
 actionPrimary:{backgroundColor:'#B91838',borderColor:C.redLight},
 actionText:{fontSize:14,fontWeight:'800',color:C.text,textAlign:'center'},
 error:{color:'#FF99AC',fontSize:13,lineHeight:19,fontWeight:'600'},
 success:{color:'#FF91A7',fontSize:13,lineHeight:19,fontWeight:'700'},
 empty:{borderWidth:1,borderColor:C.line,borderRadius:12,padding:14,backgroundColor:'#11131A',gap:4},
 emptyTitle:{fontSize:15,fontWeight:'800',color:C.text},
 entry:{borderWidth:1,borderColor:'#3A303B',borderRadius:12,backgroundColor:'#161820',padding:11,gap:10},
 entryHead:{flexDirection:'row',gap:10,alignItems:'flex-start'},
 entryIndex:{width:34,height:34,borderRadius:9,borderWidth:1,borderColor:'#794052',backgroundColor:'#2D1923',alignItems:'center',justifyContent:'center'},
 entryIndexText:{fontSize:12,color:C.redLight,fontWeight:'900'},
 entryBody:{flex:1,minWidth:0,gap:4},
 entryName:{fontWeight:'800',fontSize:15,lineHeight:20,color:C.white},
 entryDetail:{fontSize:14,lineHeight:20,color:C.text},
 entryActions:{flexDirection:'row',justifyContent:'flex-end',gap:8},
 prBadge:{alignSelf:'flex-start',backgroundColor:C.redDark,borderRadius:7,borderWidth:1,borderColor:'#80354A',color:'#FF9BAE',paddingHorizontal:8,paddingVertical:4,fontSize:12,fontWeight:'800'},
 divider:{height:1,backgroundColor:C.line,marginVertical:2},
 record:{padding:10,borderWidth:1,borderColor:'#473441',borderRadius:11,backgroundColor:'#18171F',flexDirection:'row',alignItems:'center',gap:9},
 recordMark:{width:34,height:34,borderRadius:8,backgroundColor:C.redDark,borderWidth:1,borderColor:'#794052',alignItems:'center',justifyContent:'center'},
 recordValue:{alignItems:'flex-end',gap:2,flexShrink:0},
 recordKg:{color:C.redLight,fontWeight:'900',fontSize:17}
});
