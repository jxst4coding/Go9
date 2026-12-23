// 音訊：音樂與音效分屬不同音量節點，互不中斷
const cfg={music:true,sfx:true,mv:60,sv:80,tune:'calm',stone:'wood',theme:0,libs:true};
try{Object.assign(cfg,JSON.parse(localStorage.getItem('go9.cfg')))}catch(e){}
let ac=null,buses={},musicStep=0,musicTimer=null;
const tunes={calm:[392,523,587,523,440,523,659,587],night:[220,262,330,294,247,294,349,330]};
function audio(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();for(const k of ['m','s']){buses[k]=ac.createGain();buses[k].connect(ac.destination)}applyAudio()}if(ac.state==='suspended')ac.resume();return ac}
function applyAudio(){if(!ac)return;buses.m.gain.value=cfg.music?cfg.mv/100:0;buses.s.gain.value=cfg.sfx?cfg.sv/100:0}
function tone(f,dur,g,type='sine',when=0,bus='s'){const a=audio(),o=a.createOscillator(),v=a.createGain(),t=a.currentTime+when;o.type=type;o.frequency.value=f;v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(v);v.connect(buses[bus]);o.start(t);o.stop(t+dur+.02)}
function startMusic(){if(musicTimer)return;try{audio();musicTimer=setInterval(()=>{if(!cfg.music)return;const t=tunes[cfg.tune],n=t[musicStep++%t.length];tone(n,1.2,.05,'sine',0,'m');tone(n/2,1.5,.025,'triangle',0,'m')},1250)}catch(e){}}
function playSound(type){if(!cfg.sfx)return;try{if(type==='stone'){const w=cfg.stone==='wood';tone(w?430:1250,.12,.22,'triangle');tone(w?180:620,.09,.14)}else if(type==='capture')[700,900,1150].forEach((f,i)=>tone(f,.18,.12,'triangle',i*.07));else if(type==='win')[660,880,1047].forEach((f,i)=>tone(f,.5,.1,'sine',i*.16));else tone(type==='pass'?260:350,.18,.1)}catch(e){}}
document.addEventListener('pointerdown',startMusic,{once:true});
