// 交付时更新静态资源地址。游戏直接加载 index.html，无需运行 Node。
const fs=require('node:fs');
const path=require('node:path');
const file=name=>path.join(__dirname,'..',name);
const read=name=>fs.readFileSync(file(name),'utf8');
const action=process.argv[2]||'sync';
if(!['sync','next','major','--check'].includes(action)) throw Error('用法：node tools/version.cjs [next|major|--check]');
const match=read('version.js').match(/^const GAME_VERSION='(\d+)\.(\d+)';\s*$/);
if(!match) throw Error('请检查 version.js 的版本格式');
const [,major,minor]=match;
const version=action==='major'?(Number(major)+1)+'.0':major+'.'+(Number(minor)+(action==='next'?1:0));
const html=read('index.html');
const updated=html.replace(/(<script\b[^>]*?\bsrc="[^"?]+|href="game\.css)(?:\?v=[\d.]+)?"/g,`$1?v=${version}"`);
if(action==='--check' && updated!==html) throw Error('资源版本不一致，请运行 node tools/version.cjs');
if(action==='major'||action==='next') fs.writeFileSync(file('version.js'),`const GAME_VERSION='${version}';\n`);
if(updated!==html) fs.writeFileSync(file('index.html'),updated);
console.log('V'+version);
