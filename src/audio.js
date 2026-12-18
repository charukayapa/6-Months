// Original looping arrangements. Schedule ahead so drawing the city can't alter the groove.
let ac,mix,weather,timer,beat=0,next=0,playing=false
export const tracks=['Last Train Home','Lilac Skies','Midnight Study']
export const sound={track:0,volume:.52,rain:.23}
export const isPlaying=()=>playing
export function levels(){
 if(!ac)return
 mix.gain.setTargetAtTime(sound.volume*.62,ac.currentTime,.04)
 weather.gain.setTargetAtTime(sound.rain*.09,ac.currentTime,.06)
}
let noise
function hiss(t,d,hz,gain,dest,kind='highpass'){
 const src=ac.createBufferSource(),f=ac.createBiquadFilter(),gainNode=ac.createGain()
 src.buffer=noise;f.type=kind;f.frequency.value=hz
 src.connect(f).connect(gainNode).connect(dest)
 gainNode.gain.setValueAtTime(gain,t)
 if(d)gainNode.gain.exponentialRampToValueAtTime(.0001,t+d)
 else src.loop=true
 src.start(t,Math.random()*2)
 if(d)src.stop(t+d+.01)
}
function note(t,m,d,vol,kind='sine',kick=false){
 const osc=ac.createOscillator(),g=ac.createGain()
 osc.type=kind;osc.frequency.setValueAtTime(440*2**((m-69)/12),t)
 if(kick)osc.frequency.exponentialRampToValueAtTime(44,t+.1)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(kick?.003:.021))
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.connect(g).connect(mix);osc.start(t);osc.stop(t+d+.02)
}
const chords=[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[43,53,57,59,64],[36,52,55,59,62],[45,55,59,60,64]]
function schedule(){
 if(next<ac.currentTime)next=ac.currentTime+.03
 const track=sound.track,b=30/[72,65,79][track],shift=[0,3,-2][track]
 while(next<ac.currentTime+.35){
  const step=beat%8,bar=Math.floor(beat/8)%8,t=next+(step%2?.045:0)
  const chord=chords[[[0,0,1,5,2,3,4,5],[4,1,5,5,0,1,2,3],[2,2,1,5,0,0,3,3]][track][bar]]
  if(step===0||step===5&&bar%2){
   note(t,chord[0]+shift,b*5,.21)
   chord.slice(1).forEach((n,j)=>{
    const start=t+j*.027
    note(start,n+shift,3.6,step?.044:.087)
    note(start,n+shift+11.94,1.22,.013,'triangle')
   })
  }
  if([1,3,4,7].includes(step)&&Math.random()>.48){
   const n=chord[2+Math.floor(Math.random()*3)]+12+shift
   note(t,n,1.8,.053);note(t+b*1.5,n,1.9,.017)
  }
  if(track!==1||bar%4>0){
   if(step===0||step===4||step===5&&bar%2)note(t,47,.43,.36,'sine',true)
   if(step===2||step===6){hiss(t,.25,1600,.18,mix,'bandpass');note(t,54,.128,.072)}
   hiss(t,.07+Math.random()*.09,6400,step%2?.037:.016,mix)
  }
  beat++;next+=b
 }
}
export async function toggle(){
 if(!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)()
  mix=ac.createGain();weather=ac.createGain()
  mix.connect(ac.destination);weather.connect(ac.destination)
  noise=ac.createBuffer(1,8*ac.sampleRate,ac.sampleRate)
  const a=noise.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  hiss(ac.currentTime,0,1250,.8,weather,'lowpass')
  hiss(ac.currentTime,0,3800,.19,weather,'highpass')
  levels()
 }
 if(playing){clearInterval(timer);await ac.suspend();playing=false}
 else {await ac.resume();playing=true;next=Math.max(next,ac.currentTime+.04);schedule();timer=setInterval(schedule,100)}
}
export function choose(i){sound.track=i;beat=0}
