// Transcripción de notas con IA (Basic Pitch de Spotify, licencia Apache 2.0), en segundo plano
const LIBS=['https://cdn.jsdelivr.net/npm/@spotify/basic-pitch@1.0.1/+esm','https://esm.sh/@spotify/basic-pitch@1.0.1'];
const MODELS=['https://cdn.jsdelivr.net/npm/@spotify/basic-pitch@1.0.1/model/model.json','https://unpkg.com/@spotify/basic-pitch@1.0.1/model/model.json'];
let BP=null,bp=null,last=null;
const say=text=>postMessage({type:'msg',text});
async function lib(){if(BP)return BP;let err;for(const u of LIBS){try{BP=await import(u);return BP}catch(e){err=e}}throw err||new Error('no se pudo cargar la IA de notas')}
function toNotes(o,f,minLen){
  const ev=BP.outputToNotesPoly(last.frames,last.onsets,o,f,minLen);
  // b = desvío fino de tono de la nota (mediana de su curva, en tercios de semitono): sirve para corregir afinación
  const med=a=>{if(!a||!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1]};
  return BP.noteFramesToTime(BP.addPitchBendsToNoteEvents(last.contours,ev)).map(n=>({t:n.startTimeSeconds,d:n.durationSeconds,midi:n.pitchMidi,a:n.amplitude,b:med(n.pitchBends)}));
}
onmessage=async e=>{
  const d=e.data;
  try{
    if(d.type==='run'){
      say('Cargando la IA de notas…');await lib();
      if(!bp){let err;for(const m of MODELS){try{bp=new BP.BasicPitch(m);break}catch(x){err=x}}if(!bp)throw err}
      const frames=[],onsets=[],contours=[];let lp=-1;
      await bp.evaluateModel(d.x,(f,o,c)=>{frames.push(...f);onsets.push(...o);contours.push(...c)},p=>{const q=Math.round(p*100);if(q!==lp){lp=q;say('Detectando notas con IA… '+q+'%')}});
      last={frames,onsets,contours};
      postMessage({type:'done',notes:toNotes(d.onset??0.5,d.frame??0.3,d.minLen??5)});
    }else if(d.type==='notes'){
      if(!last)throw new Error('sin análisis');postMessage({type:'done',notes:toNotes(d.onset,d.frame,d.minLen)});
    }
  }catch(err){postMessage({type:'error',message:String(err&&err.message||err)})}
};
