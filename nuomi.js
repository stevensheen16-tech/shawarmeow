'use strict';
// 装扮只替换帽子和衣服两个图层，保留脸部花纹。
const hats={
  cap:$('nuomi-hat').innerHTML,
  santa:'<path d="M-40-36Q-32-92 26-71L51-33Q27-63 23-33Z" fill="#e34d44"/><rect x="-41" y="-44" width="69" height="17" rx="8" fill="white"/><circle cx="51" cy="-31" r="11" fill="#fff"/>',
  crown:'<path d="M-26-29L-37-60L-13-49L0-71L15-49L36-62L26-29Q0-22-26-29Z" fill="url(#gold)"/><path d="M-8-41L0-51L8-41L0-32Z" fill="#ff6176"/>',
  berry:'<g transform="translate(34 -25) rotate(27) scale(1.3)"><use href="#berry"/></g><path d="M15-23L37-13" stroke="#f77d92" stroke-width="7"/>',
  bunny:'<path d="M-26-31C-73-105-14-103-9-32M9-32C13-106 68-106 26-31" fill="#fff4ef"/><path d="M-18-42L-29-72M18-42L28-72" stroke="#ffacbc" stroke-width="8"/><path d="M-37-21Q0-40 37-21" fill="none" stroke="#e47599" stroke-width="7"/>'
};
const clothes={
  bow:$('nuomi-clothes').innerHTML,
  apron:'<path d="M-23 43H19L31 72Q0 80-33 72Z" fill="#ffe1a0"/><use href="#paw" transform="translate(-2 59) scale(.6)" color="#dc753c"/>',
  cape:'<path d="M-23 44L-63 59L-45 66L-35 59L-25 65L0 50L27 65L38 58L45 65L64 59L20 42Q-1 51-23 44" fill="#b192f3"/><use href="#star" y="52"/>',
  sweater:'<path d="M-33 42Q0 53 30 42L27 69Q-4 82-31 69Z" fill="#d44a42"/><path d="M-23 59l8 6 8-6 8 6 8-6 8 6 6-7" fill="none" stroke="#ffe5be" stroke-width="5"/>',
  kimono:'<path d="M-38 44L0 51L35 43L29 69L-33 70Z" fill="#f484ab"/><path d="M-26 47L0 60L20 45" fill="none" stroke="#fff" stroke-width="6"/><rect x="-30" y="61" width="58" height="10" rx="4" fill="url(#gold)"/>'
};
const expression={eyes:$('nuomi-eyes').innerHTML,mouth:$('nuomi-mouth').innerHTML};
const belly=`<g transform="rotate(-22) scale(.8)">
 <path d="M27 46Q86 52 75 4Q71-11 62 1Q64 34 33 29" fill="#d2bead"/>
 <ellipse cx="16" cy="16" rx="44" ry="64" fill="#fffaf4"/>
 <ellipse cx="15" cy="23" rx="27" ry="36" fill="#ffe9dd" stroke="none"/>
 <g transform="translate(-10 -34) scale(.77)"><use href="#nuomi-face"/><use href="#nuomi-eyes"/><use href="#nuomi-mouth"/><use href="#nuomi-hat"/></g>
 <use href="#nuomi-clothes" transform="translate(9 -43)"/>
 ${[[-29,4],[56,3],[-16,61],[48,67]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse rx="15" ry="20" fill="white"/><use href="#paw" transform="scale(.56)" color="#ffadc0"/></g>`).join('')}
</g>`;
function dress(stars=0) {
  draw('nuomi-hat',hats[profile.wear.hat]);
  draw('nuomi-clothes',clothes[profile.wear.clothes]);
  draw('nuomi-eyes',stars===1?'<path d="M-30 4l14 6m32 0 14-6" stroke-width="5"/><ellipse cx="29" cy="16" rx="4" ry="7" fill="#94ddff"/>':
    stars===3?'<path d="M-34 9q11-16 22 0M12 9q11-16 22 0" fill="none" stroke-width="5"/>':expression.eyes);
  draw('nuomi-mouth',stars===1?'<path d="M-8 31Q0 23 8 31" fill="none"/><ellipse cy="21" rx="5" ry="3" fill="pink"/>':
    expression.mouth+(stars>=2?'<path d="M-6 30Q0 43 7 30Z" fill="#ff8495"/>':''));
}
let lastPet=0, taps=[], audioContext;
function idleCat() {
  const rest=(state.now-lastPet)%26;
  draw('counterCat',rest>20&&state.chefUntil<=state.now?belly:use('nuomi'));
}
function pet() {
  const t=performance.now();
  lastPet=state.now;
  sound('meow');
  const portrait=mode==='ready';
  const el=portrait?$('portraitCat'):$('counterCat');
  el.animate([{opacity:.7},{opacity:1}],{duration:270});
  if(portrait) {
    taps=taps.filter(at=>t-at<=3000);
    taps.push(t);
    if(taps.length>=7) {
      taps=[];
      cheatPanel();
    }
  } else message('喵～ 今天也辛苦啦！');
}
function initAudio() {
  if(!profile.sound) return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio) return;
  audioContext ||= new Audio();
  if(audioContext.state==='suspended') audioContext.resume().catch(()=>{});
}
function sound(kind) {
  if(!profile.sound || !audioContext) return;
  const ctx=audioContext, now=ctx.currentTime;
  const tones={meow:[500,910,390,.43],coin:[750,1180,1500,.19],ding:[890,1250,1280,.14],fry:[0,0,0,.38]};
  const [a,b,c,d]=tones[kind];
  const gain=ctx.createGain();
  gain.gain.setValueAtTime(.001,now);
  gain.gain.exponentialRampToValueAtTime(.085,now+.018);
  gain.gain.exponentialRampToValueAtTime(.001,now+d);
  let source;
  if(kind==='fry') {
    source=ctx.createBufferSource();
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*d),ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()-.5;
    source.buffer=buffer;
  } else {
    source=ctx.createOscillator();
    source.type=kind==='meow'?'triangle':'sine';
    source.frequency.setValueAtTime(a,now);
    source.frequency.exponentialRampToValueAtTime(b,now+d*.35);
    source.frequency.exponentialRampToValueAtTime(c,now+d);
  }
  source.connect(gain).connect(ctx.destination);
  source.start(now);
  source.stop(now+d);
}
