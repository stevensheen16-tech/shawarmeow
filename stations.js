// 与预览页共用的设计坐标和原创图案，运行时无需读取预览页。
const areas = {"pause": [12, 7, 62, 62],
  "fish-spit-left": [21, 169, 59, 486],
  "fish-spit-right": [90, 169, 59, 486],
  "salmon-tray": [15, 664, 144, 70],
  "customer-0": [195, 166, 132, 128],
  "customer-1": [342, 166, 132, 128],
  "customer-2": [489, 166, 132, 128],
  "customer-3": [636, 166, 132, 128],
  "counter-coins-0": [208, 304, 106, 60],
  "counter-coins-1": [355, 304, 106, 60],
  "counter-coins-2": [502, 304, 106, 60],
  "counter-coins-3": [649, 304, 106, 60],
  "warmer-slot-0": [785, 295, 56, 58],
  "warmer-slot-1": [851, 295, 56, 58],
  "warmer-slot-2": [917, 295, 56, 58],
  "warmer-slot-3": [983, 295, 56, 58],
  "nuomi": [1057, 151, 118, 143],
  "nuomi-cook": [1057, 306, 114, 60],
  "sauce-tuna": [176, 415, 56, 74],
  "sauce-chicken": [176, 500, 56, 78],
  "topping-dried": [242, 411, 56, 168],
  "topping-cheese": [308, 411, 56, 168],
  "topping-fries": [374, 411, 56, 168],
  "topping-powder": [440, 411, 56, 168],
  "grill-slot-0": [511, 407, 56, 170],
  "grill-slot-1": [577, 407, 56, 170],
  "grill-slot-2": [643, 407, 56, 170],
  "grill-slot-3": [709, 407, 56, 170],
  "grill-slot-4": [775, 407, 56, 170],
  "drink-milk": [846, 398, 56, 56],
  "blender-cup": [912, 398, 56, 56],
  "blender": [912, 464, 56, 56],
  "drink-fill": [846, 464, 56, 56],
  "drink-outlet-0": [846, 530, 56, 64],
  "drink-outlet-1": [912, 530, 56, 64],
  "fryer-basket-0": [982, 409, 56, 120],
  "fryer-basket-1": [1048, 409, 56, 120],
  "fryer-basket-2": [1114, 409, 56, 120],
  "fryer-fries": [987, 539, 79, 56],
  "fryer-prawn": [1086, 539, 79, 56],
  "flatbread": [187, 633, 104, 155],
  "wrap-board-left": [304, 632, 105, 146],
  "wrap-board-right": [419, 632, 105, 146],
  "wrap-bag": [538, 625, 78, 166],
  "coffee-cup-0": [632, 637, 56, 133],
  "coffee-cup-1": [698, 637, 56, 133],
  "fridge": [773, 626, 92, 160],
  "snack-fish": [876, 626, 70, 165],
  "snack-gummy-pink": [959, 613, 56, 56],
  "snack-gummy-yellow": [959, 679, 56, 56],
  "snack-gummy-purple": [959, 745, 56, 56],
  "snack-mystery": [1028, 641, 61, 150],
  "trash": [1099, 623, 74, 161],
  "wrap-board": [304, 630, 220, 154],
  "fish-spit": [17, 158, 136, 494]};
const fixtures = {
  dried: `<g transform="translate(170 403) scale(1.03125 1.1667)">
<g transform="translate(97 0)">
  <rect x="-29" y="7" width="58" height="144" rx="12" fill="#daa26c" stroke-width="2.5"/>
  <rect x="-27" y="15" width="54" height="134" rx="10" fill="#fbc483" stroke="none"/>
 </g>
 <use href="#crumb" transform="translate(82 30) rotate(0) scale(.85)"/>
<use href="#crumb" transform="translate(97 35) rotate(71) scale(.85)"/>
<use href="#crumb" transform="translate(112 30) rotate(142) scale(.85)"/>
<use href="#crumb" transform="translate(82 60) rotate(213) scale(.85)"/>
<use href="#crumb" transform="translate(97 55) rotate(284) scale(.85)"/>
<use href="#crumb" transform="translate(112 60) rotate(355) scale(.85)"/>
<use href="#crumb" transform="translate(82 80) rotate(426) scale(.85)"/>
<use href="#crumb" transform="translate(97 85) rotate(497) scale(.85)"/>
<use href="#crumb" transform="translate(112 80) rotate(568) scale(.85)"/>
<use href="#crumb" transform="translate(82 110) rotate(639) scale(.85)"/>
<use href="#crumb" transform="translate(97 105) rotate(710) scale(.85)"/>
<use href="#crumb" transform="translate(112 110) rotate(781) scale(.85)"/>
<use href="#crumb" transform="translate(82 130) rotate(852) scale(.85)"/>
<use href="#crumb" transform="translate(97 135) rotate(923) scale(.85)"/>
<use href="#crumb" transform="translate(112 130) rotate(994) scale(.85)"/>
</g>`,
  cheese: `<g transform="translate(170 403) scale(1.03125 1.1667)">
<g transform="translate(161 0)">
  <rect x="-29" y="7" width="58" height="144" rx="12" fill="#daa26c" stroke-width="2.5"/>
  <rect x="-27" y="15" width="54" height="134" rx="10" fill="#ffbd42" stroke="none"/>
 </g>
 <use href="#cheese" transform="translate(161 122) rotate(-5) scale(.95)"/>
<use href="#cheese" transform="translate(161 105) rotate(5) scale(.95)"/>
<use href="#cheese" transform="translate(161 88) rotate(-5) scale(.95)"/>
<use href="#cheese" transform="translate(161 71) rotate(5) scale(.95)"/>
<use href="#cheese" transform="translate(161 54) rotate(-5) scale(.95)"/>
<use href="#cheese" transform="translate(161 37) rotate(5) scale(.95)"/>
</g>`,
  powder: `<g transform="translate(170 403) scale(1.03125 1.1667)">
<g transform="translate(289 0)">
  <rect x="-29" y="7" width="58" height="144" rx="12" fill="#daa26c" stroke-width="2.5"/>
  <rect x="-27" y="15" width="54" height="134" rx="10" fill="#e6d9a3" stroke="none"/>
 </g>
 <g transform="translate(289 80)">
  <use href="#leaf" transform="translate(0 -5)"/><use href="#leaf" transform="translate(-4 -7) rotate(60)"/>
  <path d="M-23 0H23V43Q0 59-23 43Z" fill="url(#cream)"/>
  <ellipse rx="24" ry="12" fill="#a39952"/><path d="M-20 2Q-3-27 20 2Q0 13-20 2" fill="#c5b65d" stroke="none"/>
  <use href="#leaf" transform="translate(4 40) scale(.64)"/>
 </g>
</g>`,
  fries: `<g transform="translate(170 403) scale(1.03125 1.1667)">
<g transform="translate(225 0)">
  <rect x="-29" y="7" width="58" height="144" rx="12" fill="#daa26c" stroke-width="2.5"/>
  <rect x="-27" y="15" width="54" height="134" rx="10" fill="#ffb132" stroke="none"/>
 </g>
</g>`,
  full: `<g transform="translate(170 403) scale(1.03125 1.1667)">
 <use href="#fry" transform="translate(208 43) rotate(5) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(219 48) rotate(-6) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(230 53) rotate(12) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(241 43) rotate(-8) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(208 81) rotate(10) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(219 86) rotate(5) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(230 76) rotate(-6) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(241 81) rotate(12) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(208 119) rotate(-8) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(219 109) rotate(10) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(230 114) rotate(5) scale(1.25 1.08)"/>
<use href="#fry" transform="translate(241 119) rotate(-6) scale(1.25 1.08)"/>
</g>`,
  grill: `<g transform="translate(508 401) scale(1.069 1)" data-testid="grill">
 <rect x="13" y="169" width="278" height="30" rx="10" fill="#70382b"/>
 <rect width="305" height="191" rx="17" fill="url(#coral)"/>
 <rect width="305" height="152" rx="15" fill="#99514a"/>
 <rect x="5" y="5" width="295" height="141" rx="13" fill="url(#oven)"/>
 <path d="M10 17h285" stroke="#331d26" stroke-width="8"/><path d="M10 16h285" stroke="#956365" stroke-width="3"/>
<path d="M10 31h285" stroke="#331d26" stroke-width="8"/><path d="M10 30h285" stroke="#956365" stroke-width="3"/>
<path d="M10 45h285" stroke="#331d26" stroke-width="8"/><path d="M10 44h285" stroke="#956365" stroke-width="3"/>
<path d="M10 59h285" stroke="#331d26" stroke-width="8"/><path d="M10 58h285" stroke="#956365" stroke-width="3"/>
<path d="M10 73h285" stroke="#331d26" stroke-width="8"/><path d="M10 72h285" stroke="#956365" stroke-width="3"/>
<path d="M10 87h285" stroke="#331d26" stroke-width="8"/><path d="M10 86h285" stroke="#956365" stroke-width="3"/>
<path d="M10 101h285" stroke="#331d26" stroke-width="8"/><path d="M10 100h285" stroke="#956365" stroke-width="3"/>
<path d="M10 115h285" stroke="#331d26" stroke-width="8"/><path d="M10 114h285" stroke="#956365" stroke-width="3"/>
<path d="M10 129h285" stroke="#331d26" stroke-width="8"/><path d="M10 128h285" stroke="#956365" stroke-width="3"/>
</g>`,
  basket: `  <rect x="-27" y="-5" width="54" height="108" rx="11" fill="url(#oil)" stroke-width="3"/>
  <path d="M-23 72H23M-22 84H22M-16 68V96M-5 68V96M5 68V96M16 68V96" stroke="#8c6444" stroke-width="2" fill="none"/>
  <rect x="-24" y="65" width="48" height="34" rx="6" stroke="#533926" stroke-width="2" fill="#fffced33"/>
  <path d="M0 96v18" stroke-width="10"/><rect x="-10" y="99" width="20" height="23" rx="7" fill="#555265"/>
  <path d="M-3 105v10" stroke="#aea4ac" stroke-width="3"/>`,
  fryer: `<g transform="translate(977 401)" data-testid="fryer">
 <rect y="10" width="198" height="188" rx="17" fill="#a74623"/>
 <rect width="198" height="188" rx="17" fill="url(#copper)"/>
 <rect x="10" y="138" width="79" height="55" rx="14" fill="url(#cream)"/>
 <use href="#fries" transform="translate(49 164) scale(.62)"/>
</g>`,
  prawn: `<g transform="translate(977 401)">
 <rect x="109" y="138" width="79" height="55" rx="14" fill="url(#cream)"/>
 <use href="#prawn" transform="translate(148 166) rotate(18) scale(.65)"/>
</g>`,
  milk: `<g transform="translate(841 396)" data-testid="drink-machine">
 <rect x="0" y="2" width="129" height="202" rx="16" fill="#74578e"/>
 <rect width="129" height="199" rx="15" fill="url(#violet)"/>
 <g transform="translate(33 30)">
  <use href="#drink-key" color="#fff0cd"/>
  <path d="M-7-4Q-11-15 0-19Q11-8 6-3Q0 3-7-4Z" fill="#fff" stroke-width="2"/>
  <text y="15" style="font-size:16px">羊奶</text>
 </g>
 <rect x="5" y="128" width="119" height="67" rx="11" fill="#826389" stroke-width="2.5"/>
 <use href="#milk-nozzle" x="33" y="128"/>
 <rect y="192" width="129" height="11" rx="5" fill="url(#violet)" stroke-width="2.5"/>
</g>`,
  fill: `<g transform="translate(841 396)">
 <g transform="translate(33 96)">
  <use href="#drink-key" color="#ffdc7b"/>
  <text y="-5">一键</text><text y="13">接满</text>
 </g>
</g>`,
  shake: `<g transform="translate(841 396)">
 <g id="blenderArt" data-phase="empty" transform="translate(99 0)" aria-label="带刀片的搅拌机">
  <path d="M12 18H20Q27 18 26 25L23 40Q22 46 11 46" stroke-width="7" fill="none"/>
  <path d="M12 18H20Q27 18 26 25L23 40Q22 46 11 46" stroke-width="2.5" stroke="#f4ecff" fill="none"/>
  <path d="M-27 12H16L12 59H-18L-23 21L-30 16Z" fill="url(#glass)" fill-opacity=".4" stroke-width="2.6"/>
  <g class="liquid" stroke="none">
    <path d="M-21 24Q-12 20-4 24T13 23L10 56H-16Z" fill="currentColor"/>
    <g class="froth" fill="none" stroke="white" stroke-width="2.5">
      <path d="M-15 29Q-7 35 9 29M-11 36Q-5 40 5 36"/>
      <circle cx="-12" cy="23" r="2" fill="white"/><circle cx="6" cy="26" r="1"/>
    </g>
    <use class="fruit" href="#berry" transform="translate(-4 29) scale(.67)"/>
  </g>
  <path d="M-16 20L-14 34M9 22H5M9 28H6" stroke="white" stroke-width="3"/>
  <path d="M-4 55V46M-4 46L-17 39L-12 48L-4 50L8 45L11 38L-4 46Z" fill="#fff" stroke="#3b3c50" stroke-width="2"/>
  <circle cx="-4" cy="47" r="3" fill="#ede9ff" stroke="#453b55" stroke-width="2"/>
  <rect x="-12" y="1" width="15" height="8" rx="4" fill="#715079" stroke-width="2"/>
  <rect x="-26" y="6" width="45" height="9" rx="4" fill="url(#violet)" stroke-width="2.5"/>
  <path d="M-18 58H12L19 69H-25Z" fill="#4b435b"/>
  <path d="M-29 78Q-29 64-17 64H16Q27 64 27 78L29 116Q29 124 20 124H-22Q-30 124-30 116Z" fill="#8e6daa" stroke-width="2.5"/>
  <rect x="-24" y="74" width="47" height="43" rx="13" fill="#9e3d58" stroke-width="2"/>
  <rect x="-24" y="71" width="47" height="41" rx="13" fill="url(#pink)" stroke-width="2"/>
  <path d="M-10 83Q-6 74 8 81L4 78M10 80V85H5M9 86Q2 92-7 88" stroke="#773547" stroke-width="2.1" fill="none"/>
  <text x="-1" y="105" style="font-size:16px">搅拌</text>
 </g>
</g>`,
  outlet: `<g transform="translate(841 396)">
 <use href="#milk-nozzle" x="99" y="128"/>
</g>`,
  latte: `<g transform="translate(625 623)" data-testid="coffee-machine">
 <rect x="8" y="149" width="122" height="24" rx="7" fill="#734035"/>
 <rect y="9" width="138" height="155" rx="18" fill="url(#coral)"/>
 <rect x="9" y="44" width="120" height="101" rx="10" fill="#713d38"/>
 <rect x="19" y="64" width="100" height="73" rx="9" fill="#97594b" stroke="none"/>
 <rect x="17" width="104" height="21" rx="8" fill="url(#glass)"/>
 <rect y="9" width="138" height="54" rx="16" fill="url(#coral)"/>
 <circle cx="69" cy="36" r="21" fill="url(#cream)"/>
 <path d="M55 35a14 14 0 0 1 28 0" stroke="#e89b43" fill="none" stroke-width="4"/>
 <path d="M69 39l7-14"/><circle cx="69" cy="39" r="3"/>
 <g transform="translate(36 0)">
  <rect x="-21" y="63" width="42" height="9" rx="3" fill="url(#glass)"/>
  <rect x="-7" y="72" width="14" height="9" rx="3" fill="#ffcb67"/>
</g>
 <circle cx="23" cy="35" r="9" fill="#ffe890"/><circle cx="115" cy="35" r="9" fill="#9dd977"/>
 <rect y="139" width="138" height="26" rx="8" fill="url(#coral)"/>
 <path d="M18 147H120M18 155H120" stroke="#8c3b28" stroke-width="4"/>
</g>`,
  cup: `<g transform="translate(625 623)">
<g transform="translate(99 0)">
  <rect x="-21" y="63" width="42" height="9" rx="3" fill="url(#glass)"/>
  <rect x="-7" y="72" width="14" height="9" rx="3" fill="#ffcb67"/>
</g></g>`,
  orange: `<g transform="translate(773 626)">
 <rect x="9" y="145" width="75" height="22" rx="7" fill="#734035"/>
 <rect width="92" height="160" rx="17" fill="url(#aqua)"/>
 <path d="M4 41H88M11 8H73" fill="none" stroke="#fff9e7" stroke-width="4"/>
 <path d="M1 38H91"/>
 <path d="M46 7V31M35 13L57 25M35 25L57 13" stroke="#4485a1" stroke-width="4"/>
 <rect x="9" y="51" width="60" height="96" rx="12" fill="#7faabc"/>
 <rect x="12" y="57" width="54" height="87" rx="9" fill="#cff4ff" stroke="none"/>
 <use href="#orange" transform="translate(39 102) scale(1.04)"/>
 <path d="M13 78L36 55M39 66L47 58" stroke="white" stroke-width="4" opacity=".78"/>
 <rect x="74" y="62" width="12" height="50" rx="6" fill="url(#cream)" stroke-width="2.5"/>
</g>`,
  gummy: `<g transform="translate(987 707)">
 <rect x="-35" y="-97" width="70" height="194" rx="22" fill="url(#cream)"/>
 <g transform="translate(0 -66)">
  <rect x="-28" y="-27" width="56" height="54" rx="16" fill="#ffd5dc" stroke-width="2"/>
  <use href="#gummy" color="#ff779a"/>
 </g>
<g transform="translate(0 0)">
  <rect x="-28" y="-27" width="56" height="54" rx="16" fill="#ffe2ac" stroke-width="2"/>
  <use href="#gummy" color="#eca827"/>
 </g>
<g transform="translate(0 66)">
  <rect x="-28" y="-27" width="56" height="54" rx="16" fill="#e6d9f9" stroke-width="2"/>
  <use href="#gummy" color="#ac87ef"/>
 </g>
</g>`,
  mystery: `<g transform="translate(1058 715)">
 <path d="M-32-36L-17-66H32L30 36L17 50H-32Z" fill="#8860a8"/>
 <path d="M-32-36L-17-66H32L17-36Z" fill="#efd7ff"/>
 <path d="M-32-36H17V50H-32Z" fill="url(#violet)"/>
 <path d="M-21-36V-52L-12-44L-2-52V-36" fill="#ffdd6b" stroke-width="2"/>
 <text x="-7" y="19" style="fill:#fff7bb;stroke:#71385f;stroke-width:4px;paint-order:stroke;font:bold 44px Georgia">?</text>
 <use href="#star" transform="translate(-21 26) scale(.61)"/><use href="#star" transform="translate(6 -20) scale(.65)"/>
</g>`,
  trash: `<g transform="translate(1136 711)">
 <ellipse cy="68" rx="39" ry="12" fill="#9f4f35" stroke="none" opacity=".46"/>
 <rect x="24" y="-51" width="12" height="45" rx="5" fill="#514450"/>
 <g transform="translate(32 -39) rotate(25)">
  <path d="M-45-10V-21Q-45-24-41-24H-25Q-21-24-21-20V-10" fill="none" stroke-width="6"/>
  <path d="M-71-5Q-71-16-37-16Q-5-16 0-6V0H-71Z" fill="#a79ca8"/>
  <path d="M-62-10L-48-12" stroke="#fff5df" stroke-width="3"/>
  <rect x="-73" y="-7" width="77" height="10" rx="4" fill="#615b68"/>
 </g>
 <rect x="-34" y="44" width="68" height="21" rx="8" fill="#534958"/>
 <path d="M-34-29H34L31 51Q0 62-31 51Z" fill="#9792a5"/>
 <path d="M-28-21L-24 47Q-3 51 14 48L16-20Z" fill="#cecbd3" stroke="none"/>
 <path d="M-23-12L-22 37M23-12L22 37" fill="none" stroke="#726979" stroke-width="4"/>
 <path d="M-27-12L-26 37M19-12L18 37" stroke="#fff7e9" stroke-width="2"/>
 <ellipse cy="-30" rx="37" ry="13" fill="#574957"/>
 <ellipse cy="-32" rx="34" ry="10" fill="#352c39" stroke="#c8c3cd" stroke-width="3"/>
 <path d="M-30-26Q-9-19 9-23L27-25L23-12L12-16L6-11L0-16L-17-12L-19-18L-29-15Z" fill="#605163" stroke-width="2"/>
 <use href="#paw" color="#66566a" y="13"/>
 <path d="M-15 54H15L21 65Q23 71 15 72H-16Q-23 71-21 65Z" fill="#433948"/>
 <path d="M-14 54H14L19 65H-19Z" fill="#ffb251" stroke-width="2.4"/>
 <path d="M-8 58L-9 61M0 58V61M8 58L9 61" stroke-width="2.4"/>
</g>`,
  slot: `  <rect x="-29" y="-29" width="58" height="58" rx="10" fill="#b35332" stroke-width="2"/>
  <rect x="-26" y="-23" width="52" height="50" rx="8" fill="#ffce7d" stroke="none"/>`
};
fixtures.apprentice=`<g transform="translate(834 247) scale(.65)">
 <use href="#ginger"/>
 <g id="apprentice-hat" transform="rotate(-9 0 -47)">
  <path d="M-39-45Q-39-80 0-80Q36-80 42-47Z" fill="#52bab2"/>
  <path d="M-11-78Q-26-65-22-46M12-77Q23-67 24-48" fill="none" stroke="#267b7b"/>
  <ellipse cy="-81" rx="7" ry="4" fill="#ffcf5d"/>
  <use href="#fish" color="#ffe678" transform="translate(2 -62) scale(.71)"/>
  <path d="M-40-48Q-4-54 42-48Q61-42 56-36Q51-29 15-38L-39-40Z" fill="#308d91"/>
  <path d="M-33-45L18-44Q42-42 50-38" stroke="#8ee0cc" fill="none"/>
 </g>
 <use href="#helper"/>
</g>`;
fixtures.waiter=`<g transform="translate(925 246) scale(.65)">
 <use href="#cow"/><use href="#helper"/><use href="#bow" color="#ffb535" y="42"/>
</g>`;
fixtures.cashier=`<g transform="translate(1016 247) scale(.63)">
 <use href="#bib" color="#a67559"/><use href="#head" fill="#b88664"/><g clip-path="url(#mask)"><use href="#tabby" color="#654338"/></g>
 <use href="#ears"/><use href="#eyes"/><use href="#face"/><use href="#helper"/>
 <path d="M-48 39l28 5M48 39l-28 5" stroke="#7893b8" stroke-width="11"/>
</g>`;
fixtures.chef=`<g transform="translate(1114 335)">
 <rect x="-57" y="-25" width="114" height="56" rx="20" fill="#a45226"/>
 <rect x="-57" y="-29" width="114" height="55" rx="20" fill="url(#gold)"/>
 <rect x="-51" y="-23" width="102" height="42" rx="15" fill="#9c3d29" stroke="#fff0a9" stroke-width="2"/>
 <text y="-4" style="fill:#fff8df;font-size:14px">糯米</text>
 <text y="13" style="fill:#fff8df;font-size:16px">亲自下厨</text>
 <use href="#star" transform="translate(-28 -10) scale(.56)"/>
 <use href="#star" transform="translate(28 -10) scale(.56)"/>
</g>`;
