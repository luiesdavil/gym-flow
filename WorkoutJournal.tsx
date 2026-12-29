import React,{useMemo,useState} from 'react';
import {Pressable,StyleSheet,Text,TextInput,View} from 'react-native';
import {SPIDER as C,glass} from './SpiderTheme';
import {
 type Journal,type JournalEntry,type PersonalRecord,exerciseNameFromTask,exerciseKey,isJournalDay,
 journalDayStats,journalEntryId,personalRecords,removeJournalEntry,saveJournalEntry,validateJournalDraft
} from './journal';
import {groupJournalRows,improvesRecord,dayRecordCount,exerciseTrend} from './workout-log';
import {EnergyPulse,MotionFill,useActionPulse} from './Motion';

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

function Editor({draft,onDraft,onSave,onCancel,error,editing=false,grouped=false}:{
 draft:Draft;onDraft:(draft:Draft)=>void;onSave:()=>void;onCancel?:()=>void;error?:string;editing?:boolean;grouped?:boolean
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
   {grouped&&<View style={s.numeric}>
    <Text style={s.label}>Số set</Text>
    <TextInput accessibilityLabel={editing?'Số set khi sửa':'Số set thực tế'} style={s.input} keyboardType="number-pad" value={draft.sets} onChangeText={sets=>onDraft({...draft,sets})} maxLength={3} placeholder="3" placeholderTextColor={C.dim}/>
   </View>}
   <View style={s.numeric}>
    <Text style={s.label}>Reps / set</Text>
    <TextInput accessibilityLabel={editing?'Reps khi sửa':'Reps mỗi set'} style={s.input} keyboardType="number-pad" value={draft.reps} onChangeText={reps=>onDraft({...draft,reps})} maxLength={4} placeholder="10" placeholderTextColor={C.dim}/>
   </View>
   <View style={s.numeric}>
    <Text style={s.label}>Tạ (kg)</Text>
    <TextInput accessibilityLabel={editing?'Mức tạ khi sửa':'Mức tạ kg'} style={s.input} keyboardType="decimal-pad" value={draft.kg} onChangeText={kg=>onDraft({...draft,kg})} maxLength={7} placeholder="20" placeholderTextColor={C.dim}/>
   </View>
  </View>
  <Text style={s.caption}>Nhập 0 kg nếu không dùng tạ. Bản ghi nhiều set cũ giữ chung thông số.</Text>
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
 const [notice,setNotice]=useState<{day:string;text:string;pr?:boolean;animate?:boolean}|null>(null);
 const [logPulse,playLogPulse]=useActionPulse<{day:string;pr:boolean}>();
 const [confirm,setConfirm]=useState<{day:string;id:string}|null>(null);
 const [expandedTasks,setExpandedTasks]=useState(false),[expandedRecords,setExpandedRecords]=useState(false);
 const [opened,setOpened]=useState<Record<string,boolean>>({});
 const [composer,setComposer]=useState<Record<string,boolean>>({});
 const draft=drafts[day]??empty,edit=edits[day],rows=journal[day]??[],composing=composer[day]!==false;
 const stats=useMemo(()=>journalDayStats(rows),[rows]);
 const records=useMemo(()=>personalRecords(journal),[journal]);
 const recordMap=useMemo(()=>new Map(records.map(record=>[record.key,record])),[records]);
 const groups=useMemo(()=>groupJournalRows(rows),[rows]);
 const dayPR=useMemo(()=>dayRecordCount(journal,day),[journal,day]);
 const draftKey=exerciseKey(draft.exercise);
 const activeGroup=groups.find(group=>group.key===draftKey);
 const choices=useMemo(()=>{
  const seen=new Set<string>();return tasks.map(task=>({id:task.id,exercise:exerciseNameFromTask(task.title)||task.title.trim()})).filter(task=>{
   const key=exerciseKey(task.exercise);if(!key||seen.has(key))return false;seen.add(key);return true;
  });
 },[tasks]);
 function errorFor(key:string,error:string){setErrors(prev=>({...prev,[key]:error}))}
 function updateDraft(next:Draft){setDrafts(prev=>({...prev,[day]:{...next,sets:'1'}}));errorFor(day,'');setNotice(null)}
 function updateEdit(next:Draft){if(!edit)return;setEdits(prev=>({...prev,[day]:{id:edit.id,draft:next}}));errorFor(day+':edit','')}
 function openComposer(exercise:string,taskId?:string){
  const group=groups.find(group=>group.key===exerciseKey(exercise));
  const last=group?.rows.at(-1);
  updateDraft({exercise:exercise.slice(0,100),sets:'1',reps:last?String(last.reps):'',kg:last?String(last.kg):'',...(taskId?{taskId}:{})});
  setComposer(prev=>({...prev,[day]:true}));
  if(group)setOpened(prev=>({...prev,[day+':'+group.key]:true}));
 }
 function choose(task:{id:string;exercise:string}){openComposer(task.exercise,task.id)}
 function custom(){openComposer('')}
 function changeName(exercise:string){
  const same=exerciseKey(exercise)===draftKey;
  const {taskId:_,...rest}=draft;
  updateDraft(same?{...draft,exercise}:{...rest,exercise});setComposer(prev=>({...prev,[day]:true}));
  const group=groups.find(g=>g.key===exerciseKey(exercise));if(group)setOpened(prev=>({...prev,[day+':'+group.key]:true}));
 }
 function save(isEdit:boolean){
  if(!isJournalDay(day))return;
  const current=isEdit?edit?.draft:{...draft,sets:'1'};
  if(!current)return;
  if(isEdit&&!rows.some(row=>row.id===edit!.id)){errorFor(day+':edit','Bài tập đã thay đổi trên thiết bị khác. Hãy thử lại.');return}
  const validation=validateJournalDraft(current);
  if(!validation.ok){errorFor(isEdit?day+':edit':day,validation.error);return}
  const entry:JournalEntry={id:isEdit?edit!.id:journalEntryId(),...validation.entry,...(current.taskId?{taskId:current.taskId}:{})};
  const newPR=!isEdit&&improvesRecord(entry,recordMap.get(exerciseKey(entry.exercise)));
  onChange(prev=>saveJournalEntry(prev,day,entry,isEdit));
  if(isEdit){setEdits(prev=>({...prev,[day]:undefined}));errorFor(day+':edit','')}
  else{
   setDrafts(prev=>({...prev,[day]:{exercise:entry.exercise,sets:'1',reps:String(entry.reps),kg:String(entry.kg),...(entry.taskId?{taskId:entry.taskId}:{})}}));
   setComposer(prev=>({...prev,[day]:false}));setOpened(prev=>({...prev,[day+':'+exerciseKey(entry.exercise)]:true}));errorFor(day,'');
  }
  if(!isEdit)playLogPulse({day,pr:newPR});
  setNotice({day,pr:newPR,animate:!isEdit,text:isEdit?'Đã cập nhật bài tập.':newPR?'PR mới! Đã ghi nhận set tập.':'Đã ghi nhận 1 set thực tế.'});
 }
 function startEdit(row:JournalEntry){
  setConfirm(null);setNotice(null);
  setEdits(prev=>({...prev,[day]:{id:row.id,draft:{exercise:row.exercise,sets:String(row.sets),reps:String(row.reps),kg:String(row.kg),...(row.taskId?{taskId:row.taskId}:{})}}}));
  errorFor(day+':edit','');
 }
 function cancelEdit(){setEdits(prev=>({...prev,[day]:undefined}));errorFor(day+':edit','')}
 function remove(row:JournalEntry){onChange(prev=>removeJournalEntry(prev,day,row.id));setConfirm(null);if(edit?.id===row.id)cancelEdit();setNotice({day,text:'Đã xóa dòng nhật ký.'})}
 const setHeader=<View style={s.tableHeader}><Text style={[s.tableLabel,s.setCol]}>SET</Text><Text style={[s.tableLabel,s.valueCol]}>KG</Text><Text style={[s.tableLabel,s.valueCol]}>REPS</Text><Text style={[s.tableLabel,s.checkCol]}>GHI</Text></View>;
 function newRow(index:number){return <View style={s.newRow}>
  <View style={s.tableRow}>
   <Text style={[s.setNumber,s.setCol]}>{index}</Text>
   <TextInput accessibilityLabel="Mức tạ kg" style={[s.setInput,s.valueCol]} keyboardType="decimal-pad" value={draft.kg} onChangeText={kg=>updateDraft({...draft,kg})} maxLength={7} placeholder="0" placeholderTextColor={C.dim}/>
   <TextInput accessibilityLabel="Reps mỗi set" style={[s.setInput,s.valueCol]} keyboardType="number-pad" value={draft.reps} onChangeText={reps=>updateDraft({...draft,reps})} maxLength={4} placeholder="10" placeholderTextColor={C.dim}/>
   <Pressable accessibilityRole="button" accessibilityLabel="Ghi nhận set" onPress={()=>save(false)} style={({pressed})=>[s.checkButton,s.checkCol,pressed&&{opacity:.65}]}><Text style={s.checkMark}>✓</Text></Pressable>
  </View>
  <Text style={s.caption}>0 kg nếu tập không tạ. Chạm ✓ để lưu set này.</Text>
  {!!errors[day]&&<Text style={s.error} accessibilityRole="alert" accessibilityLiveRegion="polite">{errors[day]}</Text>}
 </View>}
 function trend(key:string){
  const {points,unit}=exerciseTrend(journal,key,day),max=Math.max(1,...points.map(p=>p.value));
  return <View style={s.trend}>
   <View style={s.sectionHead}><Text style={s.miniTitle}>TIẾN BỘ</Text><Text style={s.caption}>{unit==='kg'?'Tạ nặng nhất':'Reps cao nhất'} · tối đa 7 ngày có ghi</Text></View>
   {points.length>0?<View style={s.chart}>{points.map(point=><View key={point.date} style={s.chartCol} accessible accessibilityLabel={dayLabel(point.date)+': '+number(point.value)+' '+unit}>
    <Text numberOfLines={1} adjustsFontSizeToFit style={s.chartValue}>{number(point.value)}</Text><View style={s.chartTrack}><MotionFill axis="y" extent={48} ratio={(point.value?Math.max(4,point.value/max*48):2)/48} style={s.chartBar}/></View><Text style={s.chartDate}>{point.date.slice(8)}/{Number(point.date.slice(5,7))}</Text>
   </View>)}</View>:<Text style={s.caption}>Chưa có điểm dữ liệu.</Text>}
  </View>
 }
 return <View key={day} {...glass('panel')} style={s.card}>
  <View style={s.head}>
   <View style={{flex:1,minWidth:0,gap:4}}><Text style={s.kicker}>WORKOUT LOG</Text><Text style={s.title}>Nhật ký tập luyện</Text><Text style={s.caption}>{dayLabel(day)} · {groups.length} bài tập đã ghi</Text></View>
   <View style={s.dateChip}><Text style={s.dateText}>PRO</Text></View>
  </View>
  <View style={s.statRow}>
   {[['Tổng set',stats.sets],['Tổng tải (kg)',stats.volume],['PR trong ngày',dayPR]].map(([label,value])=>
    <View style={s.stat} key={String(label)}><Text style={s.statLabel}>{label}</Text><Text style={s.statValue} numberOfLines={1} adjustsFontSizeToFit>{number(Number(value))}</Text></View>)}
  </View>
  <View style={s.composerHead}><Text style={s.section}>Ghi bài tập</Text><Text style={s.caption}>Chọn từ lịch hoặc nhập bài riêng.</Text>
   {choices.length>0&&<View style={s.choices}><View style={s.chips}>
    {(expandedTasks?choices:choices.slice(0,6)).map(task=>{
     const active=task.id===draft.taskId;
     return <Pressable key={task.id} accessibilityRole="button" accessibilityLabel={'Chọn '+task.exercise} accessibilityState={{selected:active}} onPress={()=>choose(task)} style={[s.chip,active&&s.selected]}><Text style={[s.chipText,active&&{color:C.white}]}>{task.exercise}</Text></Pressable>
    })}
    <Pressable accessibilityRole="button" onPress={custom} style={s.chip}><Text style={s.chipText}>+ Bài khác</Text></Pressable>
   </View>{choices.length>6&&<Action label={expandedTasks?'Thu gọn bài tập':'Xem tất cả bài tập'} onPress={()=>setExpandedTasks(v=>!v)}/>}</View>}
   <Text style={s.label}>Tên bài tập</Text><TextInput accessibilityLabel="Tên bài tập nhật ký" value={draft.exercise} onChangeText={changeName} maxLength={100} placeholder="VD: Bench Press" placeholderTextColor={C.dim} style={s.input} returnKeyType="next"/>
  </View>
  {!activeGroup&&composing&&<View style={s.exerciseCard}><Text style={s.entryName}>{draft.exercise.trim()||'Bài tập mới'}</Text>{setHeader}{newRow(1)}</View>}
  {notice?.day===day&&<View style={[s.notice,notice.pr&&s.prNotice]}><EnergyPulse event={notice.animate&&logPulse?.target.day===day?logPulse.event:undefined} kind={logPulse?.target.pr?'pr':'normal'}/><Text style={s.success} accessibilityLiveRegion="polite">{notice.text}</Text></View>}
  <View style={s.sectionHead}><Text style={s.section}>Lịch sử buổi tập</Text><Text style={s.caption}>{groups.length} bài · {number(stats.reps)} reps</Text></View>
  {groups.length===0?<View style={s.empty}><Text style={s.emptyTitle}>Chưa có bài tập đã ghi.</Text><Text style={s.caption}>Thêm set đầu tiên để bắt đầu theo dõi.</Text></View>:groups.map((group,i)=>{
   const groupId=day+':'+group.key;
   const working=composing&&draftKey===group.key;
   const hasPending=!!edit&&group.rows.some(row=>row.id===edit.id)||confirm?.day===day&&group.rows.some(row=>row.id===confirm.id);
   const expanded=Boolean((opened[groupId]??working)||hasPending);
   const pr=recordMap.get(group.key),last=group.rows.at(-1)!;let offset=0;
   return <View key={group.key} style={[s.exerciseCard,working&&s.workingCard]}>
    <Pressable accessibilityRole="button" accessibilityLabel={group.exercise+' · '+group.sets+' set · '+(hasPending?'Đang chỉnh sửa':expanded?'Thu gọn':'Xem chi tiết')} accessibilityState={{expanded,disabled:!!hasPending}} disabled={!!hasPending} onPress={()=>setOpened(prev=>({...prev,[groupId]:!expanded}))} style={s.exerciseHead}>
     <View style={s.entryIndex}><Text style={s.entryIndexText}>{String(i+1).padStart(2,'0')}</Text></View>
     <View style={s.entryBody}><Text style={s.entryName}>{group.exercise}</Text><Text style={s.caption}>{number(group.sets)} set · {number(last.kg)} kg × {number(last.reps)} reps ở set cuối</Text>{pr?.date===day&&<Text style={s.prBadge}>PR · {recordLabel(pr)}</Text>}</View>
     <Text style={s.chevron}>{expanded?'⌃':'⌄'}</Text>
    </Pressable>
    {expanded&&<>{setHeader}{group.rows.map(row=>{
     const from=offset+1;offset+=row.sets;const range=row.sets===1?String(from):from+'–'+offset;
     const deleting=confirm?.day===day&&confirm.id===row.id;
     return <View key={row.id} style={s.savedRow}>
      <View style={s.tableRow}><Text style={[s.setNumber,s.setCol]}>{range}</Text><Text style={[s.tableValue,s.valueCol]} numberOfLines={1} adjustsFontSizeToFit>{number(row.kg)}</Text><Text style={[s.tableValue,s.valueCol]} numberOfLines={1} adjustsFontSizeToFit>{number(row.reps)}</Text><Text style={[s.savedTick,s.checkCol]} accessibilityLabel="Đã ghi">✓</Text></View>
      {row.sets>1&&<Text style={s.caption}>{row.sets} set cùng thông số (bản ghi cũ)</Text>}
      {edit?.id===row.id?<Editor editing grouped={row.sets>1} draft={edit.draft} onDraft={updateEdit} onSave={()=>save(true)} onCancel={cancelEdit} error={errors[day+':edit']}/>:deleting?<View style={s.editor}>
       <Text style={s.error}>Xóa bản ghi {row.sets} set này? Kỷ lục sẽ được tính lại.</Text><View style={s.editorActions}><Action label="Hủy" onPress={()=>setConfirm(null)}/><Action label="Xác nhận xóa" primary onPress={()=>remove(row)}/></View>
      </View>:<View style={s.entryActions}><Action label="Sửa" accessibilityLabel={'Sửa '+group.exercise+' set '+range} onPress={()=>startEdit(row)}/><Action label="Xóa" accessibilityLabel={'Xóa '+group.exercise+' set '+range} onPress={()=>setConfirm({day,id:row.id})}/></View>}
     </View>
    })}
    {working&&newRow(group.sets+1)}
    {trend(group.key)}</>}
    <View style={s.cardActions}><Action label={working?'Hủy set mới':'+ Set'} primary={!working} accessibilityLabel={working?'Hủy set mới '+group.exercise:'Thêm set '+group.exercise} onPress={()=>working?setComposer(prev=>({...prev,[day]:false})):openComposer(group.exercise,last.taskId)}/></View>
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
 kicker:{color:C.redLight,fontSize:10,fontWeight:'900',letterSpacing:1.3},
 composerHead:{gap:8},
 exerciseCard:{borderWidth:1,borderColor:'#493844',backgroundColor:'#14161D',borderRadius:15,padding:10,gap:10},
 workingCard:{borderColor:'#B84660'},
 exerciseHead:{flexDirection:'row',alignItems:'center',gap:8,minHeight:44},
 chevron:{color:C.muted,fontSize:22,fontWeight:'700'},
 tableHeader:{flexDirection:'row',gap:6,paddingHorizontal:6,alignItems:'center'},
 tableLabel:{fontSize:11,lineHeight:16,letterSpacing:.6,color:C.muted,fontWeight:'800',textAlign:'center'},
 setCol:{width:36,flexShrink:0,textAlign:'center'},valueCol:{flex:1,minWidth:0,textAlign:'center'},checkCol:{width:44,flexShrink:0,textAlign:'center'},
 tableRow:{flexDirection:'row',alignItems:'center',gap:6,minHeight:48},
 newRow:{gap:7,backgroundColor:'#191820',borderWidth:1,borderColor:'#67404F',borderRadius:10,padding:6},
 setNumber:{color:C.redLight,fontSize:14,fontWeight:'900',fontVariant:['tabular-nums']},
 tableValue:{color:C.white,fontSize:17,fontWeight:'800',fontVariant:['tabular-nums']},
 setInput:{minHeight:44,paddingHorizontal:4,paddingVertical:7,backgroundColor:'#0B0C11',color:C.white,borderWidth:1,borderColor:'#4B4250',borderRadius:8,fontSize:16,fontWeight:'700'},
 checkButton:{height:44,backgroundColor:'#B91838',borderColor:C.redLight,borderWidth:1,borderRadius:9,alignItems:'center',justifyContent:'center'},checkMark:{color:C.white,fontSize:22,fontWeight:'900'},
 savedRow:{gap:5,padding:6,borderBottomWidth:1,borderBottomColor:'#34303A'},
 savedTick:{color:'#B0E8CB',fontSize:20,fontWeight:'900'},
 cardActions:{flexDirection:'row',justifyContent:'flex-end'},
 trend:{backgroundColor:'#101219',borderRadius:10,padding:9,gap:8},miniTitle:{fontSize:11,color:C.redLight,letterSpacing:.8,fontWeight:'900',flexShrink:1},
 chart:{flexDirection:'row',gap:3,minHeight:77},chartCol:{flex:1,minWidth:0,alignItems:'center',gap:3},chartTrack:{height:48,width:'72%',maxWidth:27,justifyContent:'flex-end',backgroundColor:'#272832',borderRadius:5,overflow:'hidden'},chartBar:{width:'100%',borderRadius:5,backgroundColor:C.redLight},chartValue:{color:C.text,fontSize:11,fontWeight:'800',fontVariant:['tabular-nums']},chartDate:{color:C.muted,fontSize:10,fontWeight:'600'},
 notice:{backgroundColor:'#241A24',padding:10,borderRadius:9,borderWidth:1,borderColor:'#553342'},prNotice:{backgroundColor:'#381826',borderColor:C.redLight},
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
