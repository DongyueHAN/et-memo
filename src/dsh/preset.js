export const XIAOZI_PRESET='vox-companion';

function presetValue(value){return typeof value==='string'&&value?value:null}

export function recordedPreset(header,events,throughSeq=Infinity){
 let preset=presetValue(header?.agentPreset);
 for(const event of events??[]){
  if(event.seq>throughSeq)break;
  if(event.type==='agent-preset/selected')preset=presetValue(event.data?.agentPreset);
 }
 return preset;
}

export function livePreset(agent,registry){
 if(!agent?.session)return null;
 try{
  const selected=typeof registry?.presetForSession==='function'
   ?presetValue(registry.presetForSession(agent.session))
   :recordedPreset(agent.session.header,agent.session.snapshotEvents());
  if(typeof registry?.composedPreset!=='function')return selected;
  const composed=presetValue(registry.composedPreset(agent.ctx));
  return selected===composed?selected:null;
 }catch{return null}
}

export function ordinaryObservation(observation){
 const header=observation?.header, events=observation?.events;
 if(!header||!Array.isArray(events)||observation.inheritedEventCount!==0)return false;
 const selected=recordedPreset(header,events);
 const values=observation.projections?.values;
 if(values&&Object.hasOwn(values,'agentPreset')&&presetValue(values.agentPreset)!==selected)return false;
 if(!selected||selected===XIAOZI_PRESET)return false;
 let preset=presetValue(header.agentPreset);
 for(const event of events){
  if(event.type==='agent-preset/selected')preset=presetValue(event.data?.agentPreset);
  if(preset===XIAOZI_PRESET&&['turn/start','user/message','assistant/message'].includes(event.type))return false;
 }
 return true;
}
