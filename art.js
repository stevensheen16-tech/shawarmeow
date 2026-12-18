document.getElementById('art').innerHTML = `
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#ffad97"/><stop offset="1" stop-color="#ffefbc"/></linearGradient>
<linearGradient id="wood" x2="0" y2="1"><stop offset="0" stop-color="#ffda8c"/><stop offset="1" stop-color="#eca05d"/></linearGradient>
<linearGradient id="plank" x2="0" y2="1"><stop offset="0" stop-color="#e49955"/><stop offset="1" stop-color="#bb633e"/></linearGradient>
<linearGradient id="gold" x2="0" y2="1"><stop offset="0" stop-color="#fff7a6"/><stop offset="0.5" stop-color="#ffb92e"/><stop offset="1" stop-color="#d66b1c"/></linearGradient>
<linearGradient id="cream" x2="0" y2="1"><stop offset="0" stop-color="#fffef0"/><stop offset="1" stop-color="#ffe4ae"/></linearGradient>
<linearGradient id="coral" x2="0" y2="1"><stop offset="0" stop-color="#ff9c78"/><stop offset="1" stop-color="#e74b48"/></linearGradient>
<linearGradient id="violet" x2="0" y2="1"><stop offset="0" stop-color="#efe2ff"/><stop offset="1" stop-color="#9a83cf"/></linearGradient>
<linearGradient id="aqua" x2="0" y2="1"><stop offset="0" stop-color="#dcfbfc"/><stop offset="1" stop-color="#7cc5c9"/></linearGradient>
<linearGradient id="pink" x2="0" y2="1"><stop offset="0" stop-color="#ffe3df"/><stop offset="1" stop-color="#fa8d98"/></linearGradient>
<linearGradient id="toast" x2="0" y2="1"><stop offset="0" stop-color="#fdb970"/><stop offset="0.5" stop-color="#ce6438"/><stop offset="1" stop-color="#9e3e20"/></linearGradient>
<linearGradient id="salmon" x2="0" y2="1"><stop offset="0" stop-color="#ffae65"/><stop offset="0.5" stop-color="#fc7753"/><stop offset="1" stop-color="#c94729"/></linearGradient>
<linearGradient id="oil" x2="0" y2="1"><stop offset="0" stop-color="#f49b1d"/><stop offset="1" stop-color="#ffda44"/></linearGradient>
<linearGradient id="oven" x2="0" y2="1"><stop offset="0" stop-color="#612d38"/><stop offset="0.5" stop-color="#c24225"/><stop offset="1" stop-color="#ffac28"/></linearGradient>
<linearGradient id="glass" x2="0" y2="1"><stop offset="0" stop-color="#faffff"/><stop offset="0.5" stop-color="#d2ecf4"/><stop offset="1" stop-color="#93c6d4"/></linearGradient>
<pattern id="grain" width="260" height="44" patternUnits="userSpaceOnUse">
 <path stroke="#9f4223" opacity=".19" stroke-width="2" fill="none" d="M0 1H260M8 20q36-9 89-2t112 0M220 20h20M140 34h36M28 32h12"/>
</pattern>
<g id="paw" fill="currentColor" stroke="none">
 <path d="M-12 6Q-3-12 7-2C22 14 11 15 1 12Q-16 17-12 6"/>
 <ellipse cx="-14" cy="-4" rx="3.6" ry="5" transform="rotate(-25 -14 -4)"/><ellipse cx="14" cy="-4" rx="3.6" ry="5" transform="rotate(25 14 -4)"/>
 <ellipse cx="-5" cy="-11" rx="4" ry="5.4"/><ellipse cx="5" cy="-11" rx="4" ry="5.4"/>
</g>
<path id="star" d="M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12" fill="#fff6ae" stroke="none"/>
<path id="heart" d="M0 9C-22-5-7-16 0-7C7-16 22-5 0 9Z" fill="#ff6274" stroke="#9d3e37" stroke-width="2"/>
<g id="coin" stroke="#995023" stroke-width="2.4">
 <circle r="19" cy="2" fill="#de7524"/><circle r="18" fill="url(#gold)"/>
 <circle r="13.5" fill="#ffca39" stroke="#eda123"/><use xlink:href="#paw" color="#be5d1d" transform="scale(.63)"/>
 <path d="M-13-7Q-10-13-4-14" stroke="white" fill="none"/>
</g>
<g id="fish" fill="currentColor" stroke-width="2.3">
 <path d="M-13 0Q2-20 18-1Q5 18-13 3L-22 10L-21-10Z"/>
 <circle cx="10" cy="-2" r="2" fill="#653521" stroke="none"/><path d="M1-6Q-3 0 1 6" fill="none"/>
</g>
<linearGradient id="copper" x2="0" y2="1">
 <stop stop-color="#ffe6ae"/><stop offset=".38" stop-color="#f89c5c"/>
 <stop offset=".76" stop-color="#dc6f39"/><stop offset="1" stop-color="#ffc787"/>
</linearGradient>
<!-- 同一份手绘图标用于点单、柜台和设备 -->
<g id="fry" stroke="#af561d" stroke-width="2.5">
 <rect x="-4" y="-28" width="9" height="53" rx="2" fill="#ffcf37"/><path d="M-1-24V12" stroke="#fff59e"/>
</g>
<g id="fries">
 <use xlink:href="#fry" transform="translate(-17 1) rotate(-19.2)"/>
<use xlink:href="#fry" transform="translate(-10 -6) rotate(-11.2)"/>
<use xlink:href="#fry" transform="translate(-3 -2) rotate(-3.1999999999999993)"/>
<use xlink:href="#fry" transform="translate(4 -9) rotate(4.800000000000001)"/>
<use xlink:href="#fry" transform="translate(11 -3) rotate(12.8)"/>
<use xlink:href="#fry" transform="translate(18 3) rotate(20.8)"/>
 <path d="M-29-4Q0 11 29-4L23 32Q0 38-23 32Z" fill="url(#coral)"/>
 <use xlink:href="#fish" color="#fff1b5" transform="translate(2 18) scale(.82)"/>
</g>
<g id="berry" stroke-width="2.5">
 <path fill="#fd5059" d="M-14-4C-13-15 14-15 14-4Q12 10 0 16Q-12 10-14-4"/>
 <path fill="#91bb56" d="M-15-10L-4-11L-2-18L4-12L14-14L6-6L8-2L0-6L-9-2L-7-7Z"/>
 <path d="M-7 1v1m8-3v1m6 2v1M0 7v1" stroke="#ffe7a5"/>
</g>
<g id="milk" stroke-width="3">
 <path d="M-23-27H23L18 28Q0 35-18 28Z" fill="url(#glass)"/>
 <path d="M-18-16Q-5-11 18-16L14 25Q0 29-14 25Z" stroke="none" fill="currentColor"/>
 <ellipse cy="-26" rx="23" ry="6" fill="#fffdf4"/>
 <path d="M-14-11l2 17" stroke="#fff" stroke-width="4"/>
 <use xlink:href="#paw" transform="translate(2 7) scale(.65)" color="#cc6d53"/>
</g>
<g id="shake">
 <path d="M6-20l12-22h10" stroke-width="7" fill="none"/><path d="M6-20l12-22h10" stroke="#ff738c" stroke-width="4" fill="none"/>
 <use xlink:href="#milk" color="#ff9db5"/><use xlink:href="#berry" transform="translate(-8 -29) rotate(-18)"/>
</g>
<g id="latte">
 <path d="M20-10Q43-13 37 2T18 15" fill="none" stroke-width="10"/><path d="M20-10Q43-13 37 2T18 15" fill="none" stroke="#ffe9be" stroke-width="5"/>
 <path d="M-29-12Q-28 30-7 30H7Q28 30 29-12" fill="url(#cream)"/>
 <ellipse cy="-11" rx="29" ry="16" fill="#fff6db"/><ellipse cy="-11" rx="25" ry="13" fill="#b36033" stroke="none"/>
 <use xlink:href="#paw" color="#ffefc5" transform="translate(0 -10) scale(.85 .63)"/>
</g>
<g id="orange">
 <path d="M-10-32H10V-22Q21-14 20-4V30Q19 38 0 37Q-19 38-20 30V-4Q-21-14-10-22Z" fill="url(#glass)"/>
 <rect x="-13" y="-39" width="26" height="10" rx="3" fill="#ff7f42"/>
 <rect x="-16" y="-10" width="32" height="43" rx="8" fill="url(#gold)" stroke="none"/>
 <path d="M-12-9V20" stroke="white"/><circle cy="11" r="12" fill="#ff8b23" stroke="#fff8c5"/>
 <path d="M0 0Q0-10 11-6Q10 1 0 0" fill="#85b94a" stroke-width="2"/>
 <circle cx="5" cy="-12" r="3" stroke="white" stroke-width="2" fill="none"/>
</g>
<g id="prawn" stroke-width="2.6">
 <path d="M6-20Q-3-38 7-42L14-29Q27-42 29-35L20-17Z" fill="#ff6848"/>
 <path d="M-14 32Q-24 32-22 22Q-30 14-23 7Q-25-2-18-4Q-20-15-10-15Q-8-25 4-23Q13-31 21-18Q26-11 17-6Q12 0 9 7Q8 16 5 19Q3 35-6 31Q-11 38-14 32" fill="url(#gold)"/>
 <path d="M-15 19l-2-6m3-11 3-4m5-8 5-3" stroke="#fff49a" stroke-width="5"/>
 <path d="M-5 11l3-3M8-12l3-1M-8 23l-1-2" stroke="#cc691e"/>
</g>
<g id="ball">
 <circle r="18" fill="url(#toast)"/>
 <path d="M-12-5Q-9-12-3-12" stroke="#ffe39c" stroke-width="4" fill="none"/>
 <path d="M-9 10l8-4m3-2 8-4" stroke="#88331c" stroke-width="4"/>
 <path d="M2-9l3 1M-9 1l3-1" stroke="#ffdc95" stroke-width="2"/>
</g>
<g id="skewer">
 <rect x="-4" y="-55" width="8" height="126" rx="4" fill="#ffca7c"/>
 <use xlink:href="#ball" y="-36"/><use xlink:href="#ball" y="-4"/><use xlink:href="#ball" y="28"/>
</g>
<g id="wrap" transform="rotate(18)">
 <path d="M-24-19Q-36-37-20-36Q-19-52-7-41Q7-51 11-35Q31-39 23-18Z" fill="#8cbe55"/>
 <path d="M-14-15L-18-33Q-9-43 0-30L11-36Q22-32 17-18" fill="url(#salmon)"/>
 <path d="M-27-22Q-7-28 22-4L12 31H-14Z" fill="#f3b465"/>
 <path d="M-21-6Q10-24 26-21L15 32Q-1 42-14 32Z" fill="url(#cream)"/>
 <path d="M-19 7Q4 10 21 0L14 37Q2 42-13 38Z" fill="url(#pink)"/>
 <use xlink:href="#paw" transform="translate(1 23) scale(.56)" color="#a74a36"/>
</g>
<g id="gummy">
 <use xlink:href="#paw" transform="translate(0 3) scale(1.3)" color="#883c39"/>
 <use xlink:href="#paw" transform="scale(1.23)"/>
 <path d="M-9 7l4-5M-7-15v2M5-15v2" stroke="white" opacity=".8" stroke-width="3"/>
</g>
<!-- 猫咪的脸以鼻子为原点 -->
<path id="head" d="M-60-9Q-66-35-59-57Q-56-64-47-59L-21-43Q-1-49 21-43L47-59Q58-65 60-54Q65-34 60-9C82 52-79 52-60-9Z"/>
<clipPath id="mask"><use xlink:href="#head"/></clipPath>
<g id="ears" stroke="none">
 <path fill="#ff9e97" d="M-54-49L-31-36Q-45-32-54-20ZM54-49L31-36Q45-32 54-20Z"/>
 <path fill="#fff1cf" d="M-56-21l-2-11 6 5 3-5 2 9M56-21l2-11-6 5-3-5-2 9"/>
</g>
<g id="face" fill="none">
 <g stroke="#824738" stroke-width="2"><path d="M-50 6l-15-3M-49 12l-14 4M50 6l15-3M49 12l14 4"/></g>
 <g fill="#ff8c86" stroke="none" opacity=".8"><ellipse cx="-35" cy="6" rx="10" ry="5.5"/><ellipse cx="35" cy="6" rx="10" ry="5.5"/></g>
 <path d="M-10 7Q-6 14 0 6Q6 14 10 7M0 5V1" stroke-width="2.7"/>
 <path d="M-4 0Q0-3 4 0L0 4Z" stroke-width="2.4" fill="#f58a7f"/>
</g>
<g id="eye" stroke="none"><ellipse rx="6.8" ry="9.5" fill="#48262a"/><circle cx="-2" cy="-4" r="2.6" fill="#fff"/><circle cx="2" cy="5" r="1.6" fill="#dd9671"/></g>
<g id="eyes"><use xlink:href="#eye" x="-24" y="-7"/><use xlink:href="#eye" x="24" y="-7"/></g>
<g id="tabby" stroke="none" fill="currentColor">
 <path d="M-20-47Q-14-7-9-46M-6-48Q0-1 6-48M9-46Q14-7 20-47M-64-15Q-22-8-62-4M-63-2Q-34 0-62 8M64-15Q22-8 62-4M63-2Q34 0 62 8"/>
</g>
<g id="bib"><path d="M-46 61Q-46 16 0 16Q46 16 46 61Z" fill="currentColor"/><path d="M-23 61Q-20 25 0 26Q20 25 23 61" fill="#fff3db" stroke="none"/></g>
<g id="feet" fill="currentColor"><path d="M-50 54C-50 30-17 30-17 54Q-18 63-34 62Q-50 63-50 54ZM50 54C50 30 17 30 17 54Q18 63 34 62Q50 63 50 54Z"/><path d="M-39 60v-6m9 6v-6m69 6v-6m-9 6v-6" stroke-width="2"/></g>
<g id="bow" stroke-width="2.5" fill="currentColor"><path d="M0 0Q-26-24-20 0Q-26 24 0 0Q26 24 20 0Q26-24 0 0Z"/><circle r="6" fill="#ffe091"/></g>
<g id="cap"><path d="M-29-45L-29-59C-52-63-43-88-23-82C-17-103 14-103 21-83C44-91 54-61 30-57L29-45Z" fill="url(#cream)"/><path d="M-28-55Q0-61 29-55L29-44Q0-49-28-44Z" fill="#fa7162"/></g>
<g id="ginger">
 <use xlink:href="#bib" color="#f7a144"/><use xlink:href="#head" fill="#ffb657"/>
 <g clip-path="url(#mask)"><use xlink:href="#tabby" color="#d66529"/><ellipse cy="27" rx="45" ry="32" fill="#fff3d6" stroke="none"/></g>
 <use xlink:href="#ears"/><use xlink:href="#eyes"/><path d="M-7 10Q0 27 7 10" fill="#f77977" stroke-width="2.5"/><use xlink:href="#face"/>
</g>
<g id="calico">
 <use xlink:href="#bib" color="#fff6dc"/><use xlink:href="#head" fill="#fff9e9"/>
 <g clip-path="url(#mask)" stroke="none"><ellipse cx="-43" cy="-37" rx="41" ry="45" fill="#fba34f"/><ellipse cx="47" cy="-36" rx="40" ry="37" fill="#6b5351"/></g>
 <use xlink:href="#ears"/><use xlink:href="#face"/>
 <path d="M-33-5q8-14 17 0m32 0q8-14 17 0" fill="none" stroke-width="4.5"/>
 <use xlink:href="#bow" color="#ff6e81" transform="translate(38 -36) rotate(25) scale(.83)"/>
</g>
<g id="blue">
 <use xlink:href="#bib" color="#a3a5be"/><use xlink:href="#head" fill="#aaafc7"/>
 <g clip-path="url(#mask)"><use xlink:href="#tabby" color="#767894"/><ellipse cy="18" rx="29" ry="21" fill="#e8e2e5" stroke="none"/></g>
 <use xlink:href="#ears"/><use xlink:href="#face"/>
 <path d="M-34-9q8 6 17 0m34 0q8 6 17 0" fill="none" stroke-width="4.5"/>
 <use xlink:href="#bow" y="39" color="#6cc5c0"/>
</g>
<g id="cow">
 <use xlink:href="#bib" color="#544755"/><use xlink:href="#head" fill="#554957"/>
 <path d="M-54 10Q-15 5-9-23Q0-40 9-23Q15 5 54 10C34 39-34 39-54 10" fill="#fff9e9" stroke="none"/>
 <use xlink:href="#ears"/><use xlink:href="#face"/>
 <g fill="#ffdb7c" stroke="none"><circle cx="-25" cy="-8" r="12"/><circle cx="25" cy="-8" r="12"/></g><use xlink:href="#eyes"/>
</g>
<!-- 糯米：趴姿、五官与装扮可分别替换 -->
<g id="nuomi-eye">
 <circle r="10.8" fill="#46baf1" stroke="#503c37" stroke-width="2.8"/>
 <path d="M-7 4Q0 13 7 4" fill="none" stroke="#b0f2ff" stroke-width="3"/>
 <circle cy="-1" r="6.8" fill="#352b31" stroke="none"/>
 <circle cx="-3" cy="-5" r="3.3" fill="white" stroke="none"/>
 <circle cx="4" cy="3" r="1.5" fill="white" stroke="none"/>
</g>
<g id="nuomi-ear">
 <path d="M-54 2Q-63-16-55-48Q-40-46-19-25Z" fill="#ae9784"/>
 <path d="M-51-39L-30-22L-51-8Z" fill="#ffe3d4" stroke="none"/>
 <path d="M-52-41L-58-53M-50-41L-51-51M-50-11L-53-26L-45-19L-45-25" fill="none" stroke="#fff3df" stroke-width="2.6"/>
</g>
<g id="nuomi-paw" fill="#fffdf6">
 <path d="M-55 45Q-63 51-64 68C-65 83-29 83-29 70L-26 54"/>
 <path d="M-54 77q-2-4 1-8M-43 78q-2-5 1-8" stroke="#bc9d89" stroke-width="2"/>
</g>
<g id="nuomi">
 <g id="nuomi-body">
  <ellipse cy="67" rx="68" ry="13" fill="#8a402d" opacity=".28" stroke="none"/>
  <path d="M-67 54Q-70 7-22 8C-4-13 49-31 65 0Q77 20 68 49Q60 73 0 68Q-60 75-67 54Z" fill="#e7dcd1"/>
  <path d="M61 1Q79 18 65 43L56 39L61 33L55 33" fill="#cdbbaa" stroke="none"/>
  <path d="M-57 19Q-75 32-63 45L-69 50L-53 56Q-49 69-31 64L-25 71L-16 68Q-11 75-1 73L3 78L17 69L25 72L33 66Q50 70 55 58L67 55L62 47Q75 35 54 18" fill="#fffdf7"/>
  <path d="M-50 33L-42 49L-36 44Q-32 58-18 58M51 31L42 49L34 44Q31 56 18 58" fill="none" stroke="#e8d4be"/>
  <use xlink:href="#nuomi-paw"/><use xlink:href="#nuomi-paw" transform="scale(-1 1)"/>
 </g>
 <g transform="translate(-6 7) rotate(-4) scale(.89 .88)">
 <g id="nuomi-face">
  <use xlink:href="#nuomi-ear"/><use xlink:href="#nuomi-ear" transform="scale(-1 1)"/>
  <path d="M-53-7Q-38-30-6-29Q35-33 53-7L57 9L62 15L57 17L63 24L54 27Q50 39 33 39L35 43L21 42Q2 53-21 43L-35 45L-33 40Q-52 39-54 27L-63 24L-57 17L-62 15L-57 9Z" fill="#fffdf8"/>
  <g stroke="none">
   <path d="M-49 6Q-38-15-14-8L-15 14Q-34 32-52 18L-46 16ZM49 6Q38-15 14-8L15 14Q34 32 52 18L46 16Z" fill="#d3b9a0"/>
   <path d="M-49 6L-41 1Q-24-13-9 4L-13 17Q-30 27-45 12L-34 14ZM49 6L41 1Q24-13 9 4L13 17Q30 27 45 12L34 14Z" fill="#957964"/>
   <path d="M-3-26Q0-8 3-26M-18-22Q-14-9-10-12L-12-25M18-22Q14-9 10-12L12-25" fill="#735746"/>
   <path d="M0-18Q-14-8-13 8Q-12 20-38 25Q0 48 38 25Q12 20 13 8Q14-8 0-18" fill="#fffdf8"/>
  </g>
  <path d="M-17 22Q-51 11-69 16M-17 25Q-49 21-69 30M-17 28Q-43 28-61 41M17 22Q51 11 69 16M17 25Q49 21 69 30M17 28Q43 28 61 41" fill="none" stroke="white" stroke-width="2"/>
 </g>
 <g id="nuomi-eyes">
  <use xlink:href="#nuomi-eye" x="-23" y="7"/><use xlink:href="#nuomi-eye" x="23" y="7"/>
 </g>
 <g id="nuomi-mouth" stroke-width="2.4">
  <path d="M-10 27Q-6 33 0 26Q6 33 10 27M0 26V22" fill="none"/>
  <path d="M-5 19Q0 16 5 19Q5 22 0 24Q-5 22-5 19Z" fill="#ff9a9b" stroke="#a4544d" stroke-width="1.6"/>
 </g>
 <g id="nuomi-hat"><use xlink:href="#cap" transform="translate(-4 13) rotate(-8) scale(.90)"/></g>
 </g>
 <g id="nuomi-clothes"><use xlink:href="#bow" color="#ff8495" transform="translate(-2 57) scale(.75)"/></g>
</g>
<g id="helper">
 <path d="M-48 59L-41 29L-22 25L0 48L22 25L41 29L48 59" fill="#ff7760"/>
 <use xlink:href="#feet" color="#fff3dd"/>
</g>
<g id="order">
 <rect x="-67" y="-36" width="134" height="76" rx="23" fill="#964530" opacity=".35" stroke="none"/>
 <path d="M-42-39H42Q67-39 67-15V10Q67 35 42 35H10L0 45L-10 35H-42Q-67 35-67 10V-15Q-67-39-42-39Z" fill="#fffdf3"/>
 <rect x="-46" y="18" width="95" height="10" rx="5" fill="#edcfb9" stroke-width="1.7"/>
 <use xlink:href="#heart" transform="translate(-45 23) scale(.85)"/>
</g>
<g id="shop">
 <path d="M0 0V-58L34-82L68-58V0" fill="#ed9b75" stroke="none"/><path d="M-3-58L34-86L71-58" stroke="#cd6f66" stroke-width="10" fill="none"/>
 <path d="M18-41v14m28-14v14" stroke="#fff3bb" stroke-width="12"/>
</g>
<g id="bulb"><path d="M0 0V11"/><circle cy="17" r="15" fill="#fff9be" opacity=".35" stroke="none"/><circle cy="16" r="7" fill="#fff5a2" stroke-width="2"/></g>
<pattern id="awning" width="124" height="71" patternUnits="userSpaceOnUse">
 <path d="M0-4H124V36Q93 72 62 36Q31 72 0 36" fill="#bf583f"/>
 <path d="M0-4H124V31Q93 67 62 31Q31 67 0 31" fill="url(#cream)"/>
 <path d="M0-4H62V31Q31 67 0 31" fill="url(#coral)"/>
 <path d="M8 30Q29 50 51 31" fill="none" stroke="#ffb28e"/>
</pattern>

 <g id="stack">
 <ellipse cy="0" rx="17" ry="8" stroke-width="2" fill="url(#gold)"/>
<ellipse cy="-6" rx="17" ry="8" stroke-width="2" fill="url(#gold)"/>
<ellipse cy="-12" rx="17" ry="8" stroke-width="2" fill="url(#gold)"/>
 <ellipse cy="-14" rx="13" ry="5" fill="#ffdb45" stroke="#fff799" stroke-width="2"/>
 </g>
<!-- 店面升级与装修主题 -->
<g stroke-width="5">
 <g id="catTree" fill="#f3b66c" stroke-width="5">
  <rect x="-36" y="-41" width="18" height="91" rx="5"/>
  <path d="M-36-24l17-8m-17 21 17-8M-36 2l17-8" fill="none" stroke="#bd6533"/>
  <rect x="-56" y="-53" width="76" height="17" rx="8" fill="#f58a65"/>
  <path d="M-9 39V-6l8-18L15-12h15l16-12 7 18v45Z" fill="#ffdd98"/>
  <path d="M5 39V19a17 17 0 0 1 34 0v20Z" fill="#a95537"/>
  <rect x="-55" y="39" width="112" height="16" rx="8" fill="#f58a65"/>
  <path d="M-48-36v26"/><circle cx="-48" cy="-6" r="8" fill="#f88ba1"/>
 </g>
 <g id="litSign" stroke-width="5">
  <path d="M-40-26L0-55l40 29" fill="none"/>
  <circle cy="-54" r="6" fill="#f7ad51"/>
  <rect x="-59" y="-27" width="118" height="79" rx="18" fill="#ce5132"/>
  <rect x="-47" y="-15" width="94" height="55" rx="10" fill="#ffeba2"/>
  <use href="#fish" color="#ff9863" transform="translate(3 12) scale(1.8)"/>
  <path d="M-40-21h80M-40 46h80" stroke="#fffbca" stroke-width="6" stroke-dasharray="1 15"/>
 </g>
 <g id="musicBox" stroke-width="5">
  <path d="M-45 12L-52-31Q-52-42-42-42H21L32 9Z" fill="#df7555"/>
  <path d="M-35 9L-40-29H10L15 9Z" fill="#ffcf9e"/>
  <rect x="-50" y="3" width="100" height="51" rx="10" fill="#ed8eab"/>
  <path d="M-48 18H47M50 28h10V12" fill="none"/>
  <circle cx="59" cy="10" r="6" fill="#ffcf68"/>
  <use href="#heart" transform="translate(0 34) scale(.9)"/>
  <path d="M2-11v-35l40-11v35" fill="none" stroke="#fff7d2" stroke-width="14"/>
  <path d="M2-11v-35l40-11v35M3-35l38-11" fill="none" stroke-width="7"/>
  <ellipse cx="-8" cy="-11" rx="12" ry="9" fill="#ffce54"/><ellipse cx="32" cy="-21" rx="12" ry="9" fill="#ffce54"/>
 </g>
 <g id="fishChime" stroke-width="5">
  <path d="M0-59v104" fill="none"/>
  <path d="M-43-8Q-36-49 0-49T43-8Z" fill="#8cd9db"/>
  <rect x="-47" y="-12" width="94" height="15" rx="7" fill="#ffce68"/>
  <path d="M-28-24q4-9 14-11" fill="none" stroke="white"/>
  <circle cy="10" r="7" fill="#f89963"/>
  <use href="#fish" transform="translate(1 39) rotate(-14) scale(2)" color="#ff956a"/>
 </g>
 <g id="radiator" fill="#ffe6b1" stroke-width="5">
  <path d="M-39 40v14m77-14v14M-50 4h-10v23h110" fill="none" stroke-width="9"/>
  ${[-46,-22,2,26].map(x=>`<rect x="${x}" y="-23" width="21" height="68" rx="10" fill="#ffa270"/><path d="M${x+8}-11v36" stroke="#ffdeaa" stroke-width="4"/>`).join('')}
  <path d="M-28-34q-8-6 0-13t0-13M0-34q-8-6 0-13t0-13M28-34q-8-6 0-13t0-13" fill="none" stroke="#ce4b25" stroke-width="6"/>
 </g>
 <g id="shopClock" stroke-width="5">
  <path d="M-31 37l-9 15M31 37l9 15" stroke-width="10"/>
  <path d="M-61-33q8-34 42-22L-31-24ZM61-33Q53-67 19-55L31-24Z" fill="#f56853"/>
  <circle r="49" fill="#ffb748"/><circle r="37" fill="#fffadc"/>
  <path d="M0-25V0l18 10" fill="none" stroke-width="7"/>
  <circle r="6" fill="#f35441"/>
 </g>
 <g id="cakeShop" stroke-width="5">
  <ellipse cy="40" rx="58" ry="14" fill="#f69eb0"/>
  <rect x="-46" y="-10" width="92" height="52" rx="8" fill="#f6ae60"/>
  <path d="M-43 24H43" stroke="#ffe9b6" stroke-width="10"/>
  <path d="M-47-6Q-46-26-30-25Q-20-39 0-27Q21-39 31-23Q50-25 48-6V9Q39 26 31 7Q26-4 18 6Q9 23 0 5Q-7-4-14 7Q-28 25-32 5Q-44 16-47 5Z" fill="#fff7df"/>
  <use href="#berry" transform="translate(0 -37) scale(1.26)"/>
 </g>
 <g id="nightBowl" stroke-width="5">
  <rect x="-57" y="-57" width="114" height="114" rx="29" fill="#4a3c63"/>
  <path d="M-18-44Q-24-15 2-22Q-16-1-35-16Q-51-39-18-44" fill="#ffdd70" stroke="none"/>
  <path d="M4 12l37-48M19 15l27-38" stroke="#ffdfb5"/>
  <path d="M-38 7h76Q32 43 0 43T-38 7Z" fill="#f97953" stroke="#ffedd2"/>
  <path d="M-13 43H13M-28 18h55" stroke="#ffedd2"/>
 </g>
 <g id="cherryBlossom" stroke-width="4">
  ${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 8C-40-17-27-62-9-59L0-48L9-59C29-57 35-16 0 8Z" fill="#ffabc6" stroke="#a84959"/>`).join('')}
  <circle r="15" fill="#ffdc63"/>
 </g>
 <g id="snowCabin" stroke-width="5">
  <path d="M23-24v-27h16v40M-41-6L0-45 41-6v54h-82Z" fill="#d4553e"/>
  <path d="M-57-8L0-57 57-8Q64 11 43 3L0-31-42 4Q-64 14-57-8Z" fill="#f0fbff"/>
  <rect x="-29" y="9" width="23" height="22" rx="4" fill="#ffe888"/>
  <path d="M5 46V14Q16-4 28 14V46" fill="#80b49a"/>
  <path d="M-52 51Q-36 39-7 47T53 46" fill="none" stroke="white" stroke-width="10"/>
 </g>
 <g id="beachStand" stroke-width="5">
  <circle cx="36" cy="-36" r="20" fill="#ffcc56"/>
  <path d="M-53 22H52v24H-53Z" fill="#ffcf7d"/>
  <path d="M-13-37L-2 24" stroke-width="8"/>
  <path d="M-61 2Q-53-43-14-43Q20-47 40-15Q27-3 14-9Q0 4-20-3Q-40 10-61 2Z" fill="#ff8567"/>
  <path d="M-14-43Q-28-29-20-3Q0 4 14-9Q6-35-14-43Z" fill="#fff9dc"/>
  <path d="M-56 40q14 13 28 0t28 0t28 0t28 0v14H-56Z" fill="#79dce4" stroke="#367780"/>
 </g>
</g>
 <g id="warmerIcon" stroke-width="5">
   <rect x="-59" y="-23" width="118" height="71" rx="15" fill="#cb6a3b"/>
   <rect x="-59" y="-30" width="118" height="63" rx="14" fill="#fff0c1"/>
   <rect x="-49" y="-20" width="44" height="43" rx="8" fill="#ffbd62" stroke-width="4"/>
   <rect x="5" y="-20" width="44" height="43" rx="8" fill="#ffbd62" stroke-width="4"/>
   <path d="M-28-8c-15-16 14-23 0-43M0-8c-15-16 14-23 0-49M28-8c-15-16 14-23 0-43" stroke="#fffbe2" stroke-width="13" fill="none"/>
   <path d="M-28-8c-15-16 14-23 0-43M0-8c-15-16 14-23 0-49M28-8c-15-16 14-23 0-43" stroke="#be4421" stroke-width="6" fill="none"/>
   <path d="M25 41h14" stroke="#ffea84"/>
 </g>
 <g id="steam" fill="none" stroke="#fff9d9" stroke-width="4">
  <path d="M-10 0c-8-10 7-9 0-18M0-4c-9-11 9-13 0-23M10 0c-8-10 7-9 0-18"/>
 </g>

 <g id="cut">
  <path d="M-31-12Q-35-25-19-26Q0-21 21-28Q34-29 34-12L31 11Q29 21 18 23Q-4 32-30 21Q-36 15-31-12Z" fill="url(#salmon)" stroke="#873824" stroke-width="2.5"/>
  <path d="M-30-15Q-13-18 0 0T30 5M-31-2Q-17-1-8 10T21 19M-8-23Q0-22 10-11T32-9" fill="none" stroke="#ffd591" stroke-width="4"/>
  <path d="M-23-17l1 12m-3 5v6" stroke="#fff9c4" opacity=".75" stroke-width="4"/>
  <path d="M23-19L20-9m6 2-5 15M-12 16l5-3" stroke="#a1361f" stroke-width="3.5"/>
 </g>
 <g id="spindle">
  <rect x="-5" y="-35" width="10" height="504" fill="url(#cream)"/>
  <ellipse cy="436" rx="34" ry="13" fill="url(#gold)"/>
  <use xlink:href="#cut" transform="translate(0 412) rotate(-5) scale(0.66 1.08)"/>
<use xlink:href="#cut" transform="translate(0 373) rotate(4) scale(0.72 1.08)"/>
<use xlink:href="#cut" transform="translate(0 334) rotate(-2) scale(0.77 1.08)"/>
<use xlink:href="#cut" transform="translate(0 295) rotate(2) scale(0.82 1.08)"/>
<use xlink:href="#cut" transform="translate(0 256) rotate(-5) scale(0.86 1.08)"/>
<use xlink:href="#cut" transform="translate(0 217) rotate(4) scale(0.92 1.08)"/>
<use xlink:href="#cut" transform="translate(0 178) rotate(-2) scale(0.98 1.08)"/>
<use xlink:href="#cut" transform="translate(0 139) rotate(2) scale(1 1.08)"/>
<use xlink:href="#cut" transform="translate(0 100) rotate(-5) scale(0.98 1.08)"/>
<use xlink:href="#cut" transform="translate(0 61) rotate(4) scale(0.91 1.08)"/>
<use xlink:href="#cut" transform="translate(0 22) rotate(-2) scale(0.84 1.08)"/>
  <ellipse cy="-11" rx="29" ry="10" fill="url(#gold)"/>
  <path d="M-15-14L-11-24H11L15-14Z" fill="#fff192"/>
 </g>

 <g id="sauce">
  <path d="M-18-10L-12-15L-10-25H9L11-15L17-10Z" fill="#fff0cd"/>
  <rect x="-23" y="-14" width="46" height="43" rx="10" fill="currentColor"/>
  <rect x="-14" y="-21" width="28" height="10" rx="4" fill="url(#cream)" stroke-width="2"/>
  <path d="M-16-5V8" stroke="#fff" stroke-width="4" opacity=".65"/>
 </g>
 <g id="crumb" stroke-width="2">
  <path d="M-10-8L3-11L11-5V7L-3 11L-11 6Z" fill="#b76a3b"/>
  <path d="M-10-8L3-11L11-5L-2-1Z" fill="#ffdc95"/>
  <path d="M-10-8L-2-1L-3 11L-11 6Z" fill="#eda75e"/>
 </g>
 <g id="cheese" stroke-width="2.4">
  <path d="M-25-19H24V10L-25 22Z" fill="#e38913"/>
  <path d="M-25-22H24V-10Q11-7 24 0V6L-25 18Z" fill="#ffe34d" stroke="#ab5d1e"/>
  <path d="M-21-17H18" stroke="#fff9b8"/>
  <g fill="#ee9b1a" stroke="none"><circle cx="-12" cy="3" r="5"/><circle cx="3" cy="-10" r="4"/><circle cx="9" cy="1" r="3"/></g>
 </g>
 <g id="leaf" stroke-width="2"><path d="M0 0Q-25-1-22-35Q6-29 0 0Z" fill="#93bd50"/><path d="M0 0L-15-24" stroke="#5b7e34"/></g>

 <g id="drink-key" stroke-width="2.5">
  <rect x="-36" y="-22" width="72" height="49" rx="15" fill="#795185"/>
  <rect x="-36" y="-27" width="72" height="49" rx="15" fill="currentColor"/>
  <path d="M-29-16Q-27-22-19-22H15" fill="none" stroke="#fff" opacity=".85" stroke-width="3"/>
 </g>
 <g id="milk-nozzle" stroke-width="2.5">
  <rect x="-37" y="-2" width="74" height="66" rx="11" fill="#79577a"/>
  <path d="M-31 43V12Q-31 6-24 6H24Q31 6 31 12V43" fill="#946d91" stroke="none"/>
  <path d="M-10 3L-7 12H7L10 3" fill="url(#glass)"/>
  <rect x="-17" y="-2" width="34" height="8" rx="4" fill="url(#cream)"/>
  <rect x="-36" y="59" width="72" height="8" rx="4" fill="url(#violet)"/>
  <path d="M-28 63H-20M20 63H28" stroke="#fff3fa" stroke-width="2"/>
 </g>
 <g id="milk-glass" stroke-width="2.5">
  <path d="M-20 21H20L16 55Q16 59 11 59H-11Q-16 59-16 55Z" fill="url(#glass)" fill-opacity=".55"/>
  <path d="M-18 23H18L14 54Q14 57 10 57H-10Q-14 57-14 54Z" stroke="none" fill="currentColor"/>
  <ellipse cy="21" rx="20" ry="4.5" fill="currentColor" stroke="#492e39"/>
  <path d="M-14 29L-12 43" stroke="white" fill="none"/>
  <use href="#paw" transform="translate(1 42) scale(.6)" color="#d87456"/>
 </g>

 <g id="flatbread">
  <ellipse cy="4" rx="48" ry="46" fill="#db904e" stroke-width="2.4"/>
  <ellipse rx="48" ry="46" fill="url(#cream)" stroke-width="2.5"/>
  <ellipse rx="42" ry="40" fill="none" stroke="#f8ce89" stroke-width="3" stroke-dasharray="6 8"/>
  <g fill="#e7a660" stroke="none">
   <ellipse cx="-25" cy="-19" rx="7" ry="4" transform="rotate(-24 -25 -19)"/>
   <ellipse cx="18" cy="12" rx="9" ry="5"/>
   <ellipse cx="-12" cy="23" rx="8" ry="4"/>
   <circle cx="21" cy="-16" r="4"/><circle cx="-6" cy="-9" r="5"/><circle cx="-19" cy="2" r="3"/><circle cx="2" cy="29" r="3"/>
  </g>
 </g>
 <g id="plate">
  <ellipse cy="8" rx="53" ry="39" fill="#a25b34" stroke="none" opacity=".45"/>
  <ellipse cy="3" rx="53" ry="38" fill="#dc9761"/>
  <ellipse rx="53" ry="37" fill="url(#cream)"/>
  <ellipse rx="46" ry="32" fill="none" stroke="#ee9764" stroke-width="2"/>
 </g>
`;
document.getElementById('art').insertAdjacentHTML('beforeend', `
<g id="blindBox"><path d="M-27-20L-12-35H26L29 20L15 32H-27Z" fill="#f4b555"/>
<path d="M-27-20H15V32H-27Z" fill="url(#violet)"/><text x="-6" y="19" style="font:bold 36px Georgia;fill:white">?</text></g>
<g id="doubleFish"><use href="#slices" transform="scale(.42)"/><text y="9" style="font-size:25px;stroke:white;stroke-width:4;paint-order:stroke">×2</text></g>
`);
