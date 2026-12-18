'use strict';

// 《午后的小鱼铃》原创乐谱。每小节 8 个八分音符，0 是留白或前一音的延续。
// 数字是 MIDI 音高。每行依次是低音、三音和弦与主旋律。
const cafeAudio = (() => {
  const score = [
    [48, [55,59,64], [76,0,79,81,0,79,74,0]],
    [45, [55,60,64], [72,0,0,76,0,0,0,72]],
    [41, [53,57,64], [74,0,76,79,0,76,72,0]],
    [43, [53,57,62], [71,0,0,69,0,0,67,0]],
    [40, [55,59,62], [71,72,0,74,76,0,79,0]],
    [45, [55,60,64], [81,0,0,79,0,76,0,0]],
    [38, [53,57,60], [74,0,69,72,0,74,0,0]],
    [43, [53,59,62], [71,0,0,0,0,67,71,74]],

    [48, [55,59,64], [76,0,79,81,0,79,74,0]],
    [46, [55,58,64], [72,0,0,76,0,79,0,0]],
    [41, [53,57,64], [81,0,84,0,0,81,79,0]],
    [44, [53,56,60], [80,0,0,77,0,0,72,0]],
    [43, [52,55,60], [76,0,74,0,72,0,67,0]],
    [45, [52,55,60], [69,0,0,72,0,76,0,0]],
    [38, [53,57,60], [74,0,0,69,0,72,0,0]],
    [43, [53,59,62], [71,0,69,71,72,0,0,0]],

    [41, [53,57,64], [0,0,69,72,0,76,0,0]],
    [43, [55,59,65], [0,0,71,74,0,77,0,0]],
    [40, [55,59,62], [79,0,0,76,0,74,71,0]],
    [45, [55,60,64], [72,0,0,0,0,0,0,0]],
    [38, [53,57,60], [0,0,65,69,0,72,0,0]],
    [43, [53,59,62], [0,0,67,71,0,74,0,0]],
    [48, [55,59,64], [76,0,79,0,0,74,0,0]],
    [48, [55,58,64], [72,0,0,0,0,0,0,67]],

    [41, [53,57,64], [69,0,72,76,0,79,81,0]],
    [42, [54,57,63], [0,0,81,0,0,78,0,0]],
    [43, [55,60,64], [79,0,0,76,0,74,72,0]],
    [45, [55,60,64], [76,0,0,0,0,0,72,0]],
    [38, [53,57,60], [74,0,77,81,0,77,74,0]],
    [43, [53,59,62], [71,0,74,79,0,74,71,0]],
    [48, [55,57,64], [72,0,0,0,0,0,0,0]],
    [43, [53,59,62], [0,0,0,0,0,67,71,74]]
  ];

  // 整曲 RMS 约 -34.2 dBFS，提高 14.2 dB 后约为 -20 dBFS。
  const masterGain = 10 ** (14.2/20);
  // 按各音效从起音到尾音的整段 RMS 单独校准，目标 -14 dBFS。
  const cueTrimDb = {
    open:0, meow:0.4, coin:-2.1, ding:-0.5, chop:0, place:1.6, sauce:2.4,
    wrap:9.4, fry:5.4, turn:-2.7, flip:2.4, ready:-1.7, oops:3.5,
    pour:6.9, blend:4.8, fizz:4.6, upgrade:-2.7, star1:-1.7, star2:-2.2, star3:-3
  };
  let ctx, mix, effects, noise, band, timer;
  const lastCue = new Map();
  const hz = pitch => 440 * 2 ** ((pitch-69)/12);

  function bus(parent, volume) {
    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(parent);
    return gain;
  }

  // 混音后统一软限幅。普通信号保持线性，超过 0.6 的峰值平滑收敛到 0.88。
  function masterBus() {
    const limiter=ctx.createWaveShaper();
    const curve=new Float32Array(8193);
    const headroom=4, knee=0.60, ceiling=0.88;
    for(let i=0;i<curve.length;i++) {
      const x=(2*i/(curve.length-1)-1)*headroom;
      const excess=Math.abs(x)-knee;
      curve[i]=excess<=0 ? x : Math.sign(x)*(knee+(ceiling-knee)*Math.tanh(excess/(ceiling-knee)));
    }
    limiter.curve=curve;
    limiter.connect(ctx.destination);
    return bus(limiter,masterGain/headroom);
  }

  // 只从玩家主动开始或继续营业的手势调用，兼容 iPad 音频中断后恢复。
  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || (!profile.music && !profile.sound)) return;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        mix = masterBus();
        effects = bus(mix,1);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i=0; i<data.length; i++) data[i] = 2*Math.random()-1;
        lastCue.clear();
      }
      if (ctx.state !== 'running') ctx.resume().catch(()=>{});
    } catch {
      // 无音频设备时继续游戏。
      ctx = null;
    }
  }

  function envelope(output, time, length, volume, attack) {
    const gain = bus(output, 0);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time+attack);
    // 短音效保留一小段主体，避免只把瞬间的尖峰放大。
    if (output!==band) {
      gain.gain.linearRampToValueAtTime(volume*0.42, time+length*0.38);
    }
    gain.gain.exponentialRampToValueAtTime(0.0001, time+length);
    gain.gain.linearRampToValueAtTime(0, time+length+0.01);
    return gain;
  }

  function tone(output, t, from, length, volume, type='sine', to=from, attack=0.008) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(from,t);
    if (from!==to) osc.frequency.exponentialRampToValueAtTime(to,t+length*0.8);
    osc.connect(envelope(output,t,length,volume,attack));
    osc.start(t);
    osc.stop(t+length+0.012);
  }

  function brush(output,t,duration,volume,hz) {
    const source=ctx.createBufferSource();
    source.buffer=noise;
    const filter=ctx.createBiquadFilter();
    filter.type='bandpass';
    filter.frequency.value=hz;
    filter.Q.value=0.65;
    source.connect(filter).connect(envelope(output,t,duration,volume,0.008));
    source.start(t,0,duration+0.012);
  }

  function playStep(output, step, time, beat, mellow) {
    const bar=Math.floor(step/8)%score.length;
    const [root,chord,melody]=score[bar];
    const i=step%8;
    const t=time+(i%2?beat*0.066:0); // 轻微摇摆
    const shift=mellow?-2:0;
    if (i===0 || i===4) {
      const f=hz(root+shift+(i===4?7:0));
      tone(output,t,f,beat*1.9,0.135,'sine',f,0.013);
      tone(output,t,f*2,beat*0.9,0.038,'triangle');
    }
    if (i===0 || i===3 || (i===6 && bar%2===0)) {
      chord.forEach((n,j)=>{
        const start=t+j*0.016;
        tone(output,start,hz(n+shift),beat*(i===0?2.35:1.3),i===0?0.043:0.032,'triangle',hz(n+shift),0.024);
      });
    }
    const note=melody[i];
    if (note) {
      const f=hz(note+shift);
      const len=beat*(melody[i+1]?0.85:1.7);
      tone(output,t,f,len,i%2?0.079:0.101,'sine',f,0.012);
      tone(output,t,f*2,len*0.46,mellow?0.012:0.025,'triangle');
      tone(output,t+0.012,f*3.01,0.15,0.009);
    }
    if (!mellow && (i===2 || i===6)) brush(output,t,0.17,0.029,2200);
    if (i===7 && !note && bar%2===0) tone(output,t,hz(chord[2]+12+shift),0.35,0.026);
  }

  function fadeOut(output) {
    if (!output) return;
    const now=ctx.currentTime;
    output.gain.cancelScheduledValues(now);
    output.gain.setTargetAtTime(0,now,0.015);
    setTimeout(()=>output.disconnect(),120);
  }

  function stopMusic() {
    clearInterval(timer);
    fadeOut(band);
    band=null;
  }

  function startMusic() {
    stopMusic();
    if (!ctx || !profile.music || document.hidden) return;
    const mellow=['night','rain'].includes(level.event) || profile.wear.theme==='midnight';
    const beat=60/(mellow?84:98);
    const channel=band=bus(mix,0);
    channel.gain.linearRampToValueAtTime(0.56,ctx.currentTime+0.35);
    let step=Math.floor(state.now*2/beat);
    let next=ctx.currentTime+0.06;
    // 提前排一小段，画面掉帧不影响节拍。卡顿时跳过迟到的音符。
    function schedule() {
      if (channel!==band) return;
      if (mode!=='playing' || document.hidden || !profile.music) return stopMusic();
      const now=ctx.currentTime;
      if (next<now) {
        const missed=Math.ceil((now-next)*2/beat);
        step+=missed;
        next+=missed*beat/2;
      }
      while (next<now+0.25) {
        playStep(channel,step++,next,beat,mellow);
        next+=beat/2;
      }
    }
    timer=setInterval(schedule,90);
    schedule();
  }

  function silence() {
    stopMusic();
    if (!ctx) return;
    fadeOut(effects);
    effects=bus(mix,1);
  }

  function cue(name) {
    if (!ctx || !profile.sound || document.hidden || ctx.state==='closed') return;
    const t=ctx.currentTime;
    // 多个格子同时做好，只响一次。
    if (t-(lastCue.get(name)??-1)<0.09) return;
    lastCue.set(name,t);
    const output=bus(effects,10 ** ((cueTrimDb[name]??0)/20));
    const ping=(freq,duration,volume,delay=0,end=freq,type='sine')=>
      tone(output,t+delay,freq,duration,volume,type,end);
    const notes=(pitches,gap,volume=0.12)=>pitches.forEach((n,i)=>ping(hz(n),0.32,volume,i*gap));
    switch(name) {
      case 'open': notes([72,76,79],0.083,0.085); break;
      case 'meow':
        ping(490,0.16,0.14,0,850,'triangle');
        ping(850,0.40,0.13,0.094,400,'triangle');
        break;
      case 'coin': notes([88,95],0.065); ping(2640,0.15,0.03,0.066); break;
      case 'ding': notes([79,84],0.074,0.10); break;
      case 'chop':
        brush(output,t,0.14,0.17,3400);
        ping(320,0.098,0.15,0.04,135,'triangle');
        break;
      case 'place': ping(308,0.105,0.103,0,177); break;
      case 'sauce': ping(510,0.115,0.09,0,820); ping(360,0.105,0.083,0.072,560); break;
      case 'wrap':
        brush(output,t,0.16,0.128,1650);
        brush(output,t+0.09,0.19,0.092,3100);
        break;
      case 'fry':
        brush(output,t,0.78,0.147,3900);
        for (let i=0;i<5;i++) ping(530+i*91,0.047,0.045,tinyPop[i],260);
        break;
      case 'turn': notes([69,69],0.116,0.125); break;
      case 'flip': brush(output,t,0.32,0.14,2550); ping(405,0.15,0.116,0,188); break;
      case 'ready': notes([76,83],0.112); break;
      case 'oops': ping(415,0.24,0.10,0,235,'triangle'); break;
      case 'pour':
        brush(output,t,0.53,0.072,1100);
        for(let i=0;i<4;i++) ping(320+i*54,0.11,0.058,i*0.096,480+i*65);
        break;
      case 'blend': ping(118,0.55,0.085,0,330,'triangle'); brush(output,t,0.52,0.058,580); break;
      case 'fizz': ping(360,0.12,0.135,0,920); brush(output,t+0.04,0.65,0.11,5000); break;
      case 'upgrade': notes([67,72,76,79],0.086,0.11); break;
      case 'star1': notes([72,76,79],0.16); break;
      case 'star2': notes([72,76,79,84],0.145); break;
      case 'star3': notes([72,76,79,81,84,88],0.124); break;
    }
  }
  const tinyPop=[0.028,0.095,0.135,0.226,0.375];
  return { init, startMusic, stopMusic, silence, cue };
})();
const sound = cafeAudio.cue;
