import {journalDayStats,type Journal} from './journal.ts';

export const workoutTotals=journalDayStats;
export function weeklyTraining(days:readonly string[],journal:Journal){
 const activity=days.map(day=>({day,...workoutTotals(journal[day]??[]),entries:(journal[day]??[]).length}));
 return {activity,sets:activity.reduce((n,d)=>n+d.sets,0),volume:activity.reduce((n,d)=>n+d.volume,0),days:activity.filter(d=>d.entries>0).length};
}
export function workoutProgress(completed:number,total:number){
 return total>0?Math.round(Math.max(0,Math.min(1,completed/total))*100):0;
}
