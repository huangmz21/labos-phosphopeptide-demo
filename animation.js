(()=>{
const phases=[
 {title:'样品里，目标肽和背景肽混在一起',short:'看样品',body:'绿色是我们想找的磷酸肽，蓝色是大量背景肽。橙色磁珠是帮助抓取目标的载体。这里从准备好的样品开始，略去前处理和平衡。',key:'目标是富集绿色的肽，不是把整管液体都留下。',tools:'低吸附样品管、已平衡的 Fe–NTA 磁珠、移液器',gap:'当前只有容器与磁珠外形，没有真实的液体和样品状态。',station:'reagent_rack',mark:[51,51],sop:'01'},
 {title:'混匀，让目标肽结合到磁珠上',short:'结合',body:'磁珠表面的 Fe–NTA 位点让目标肽被优先捕获。混匀帮助接触；仍可能有目标未结合，也可能有少量背景随珠保留。',key:'绿色靠近橙色，表示结合；不是把磁珠变成磷酸肽。',tools:'密闭样品管、端对端旋转混匀器',gap:'mixer 目前只是外形；没有转子、管夹和管盖。',station:'mixer',mark:[59,55],sop:'06'},
 {title:'放到磁架上，把磁珠拉向管壁',short:'磁分离',body:'磁珠及其结合的肽聚在靠近磁铁的一侧。管中剩下的液体叫上清液，含有未结合的背景肽和可能丢失的目标肽。',key:'磁铁吸的是磁珠，不是直接把整管液体吸走。',tools:'磁力架、反应管',gap:'磁架有模型，但“分离完成”和珠团位置尚未实现。',station:'magnetic_separator',mark:[46,64],sop:'07'},
 {title:'吸走上清液，留下磁珠',short:'收集 FT',body:'移液时避开珠团，把上清液单独收进 FT 管。你们保留它，是为了检查有多少目标在结合阶段没有被抓住。',key:'FT 是流穿液；保留它可以定位损失，不应直接混入废液。',tools:'磁架、移液器、新枪头、FT 收集管',gap:'没有吸液高度、定量吸排液、珠团避让和分段身份。',station:'fraction_rack',mark:[54,61],sop:'07'},
 {title:'洗掉残余背景，再次留珠取液',short:'洗涤 W',body:'移开磁铁、加洗液、重新悬起磁珠，再磁分离并收集洗液。本画面合并展示这一循环：W1–W3 为缓冲液洗涤，W4 为水洗。',key:'每轮都分开收集；洗液里也可能出现损失的目标。',tools:'缓冲液、MS 级水、涡旋器、磁架、W1–W4 收集管',gap:'没有重悬、循环时序、换头或各轮分段记录。',station:'mixer',mark:[59,55],sop:'08'},
 {title:'加洗脱液，让目标离开磁珠',short:'洗脱',body:'洗脱条件使结合的目标肽重新进入液相。随后再让磁珠聚到管壁；这时要保留的是含目标的液体。',key:'与前面的洗涤不同：这次我们希望绿色进入液体。',tools:'洗脱缓冲液、混匀器、计时器、磁架',gap:'没有洗脱状态与计时；本页变化是原理示意，不是化学求解。',station:'magnetic_separator',mark:[46,64],sop:'10'},
 {title:'收集洗脱液，留下磁珠',short:'收集 E',body:'把含目标肽的液体收进 E1 / E2。动画合并展示两轮洗脱的结果；绿色富集不等于绝对纯净，也不意味着完全回收。',key:'FT、W、E 的物质去向不同，不能混成一管。',tools:'移液器、新枪头、E1/E2 低吸附管',gap:'还没有两轮洗脱的独立采集动作与样品追踪。',station:'fraction_rack',mark:[54,61],sop:'10'},
 {title:'分别检测，才能知道目标在哪里丢失',short:'检测分析',body:'按分析方法处理并检测输入样、FT、洗液与洗脱液。比较逐肽结果，区分结合损失、洗涤损失和残留。检测前的清理、干燥与重溶见详细 SOP。',key:'目标进入 E 是原理；实际回收率必须靠定量检测。',tools:'SpeedVac、选定的清理设备、LC–MS/MS、分析软件',gap:'当前只有 LC–MS 外部占位，没有检测结果接口。',station:'LCMS_external_handoff',mark:[96,54],sop:'14'}
];
phases.forEach(s=>{const row=steps.find(r=>r[0]===s.sop);s.tools=row[6];s.gap=row[8]+' 后续需'+row[9].replace(/^验证/,'验证');});
const root=document.querySelector('#experiment-animation');
root.innerHTML=`<div class="sectionhead"><div><p class="eyebrow">先看物质怎么移动</p><h2>跟着颜色，读懂磁珠富集。</h2><p>约 45 秒的原理动画。可暂停、逐步切换，再看对应器材。</p></div><span class="label orange">原理示意 · 不是机器人执行录像</span></div><div class="anim-legend"><span><i class="target-symbol"></i>目标磷酸肽</span><span><i class="background-symbol"></i>背景肽</span><span><i class="bead-symbol"></i>Fe–NTA 磁珠</span></div><div class="anim-layout"><div class="anim-board"><svg id="science-svg" viewBox="0 0 800 440" role="img" aria-labelledby="anim-svg-title anim-svg-desc"><title id="anim-svg-title">磁珠富集的物质去向示意</title><desc id="anim-svg-desc"></desc><defs><clipPath id="reaction-clip"><path d="M115 90 H295 V285 Q295 335 205 385 Q115 335 115 285Z"/></clipPath></defs><rect x="0" y="0" width="800" height="440" rx="16" fill="#edf5f8"/><g id="tube-shake"><g clip-path="url(#reaction-clip)"><rect id="reaction-liquid" x="115" y="145" width="180" height="245" fill="#d1e8f1"/></g><path d="M115 90 V285 Q115 335 205 385 Q295 335 295 285 V90" fill="none" stroke="#78949f" stroke-width="5"/><path d="M105 90 H305" stroke="#78949f" stroke-width="8" stroke-linecap="round"/></g><text x="205" y="420" text-anchor="middle" fill="#233e4a" font-size="22">反应管</text><g id="magnet"><rect x="318" y="180" width="48" height="115" rx="8" fill="#cb4f4f"/><rect x="318" y="245" width="48" height="50" rx="7" fill="#345b79"/><text x="342" y="218" text-anchor="middle" fill="white" font-size="24">N</text><text x="342" y="278" text-anchor="middle" fill="white" font-size="24">S</text></g><g id="pipette" fill="#547481"><rect x="155" y="10" width="28" height="62" rx="7"/><path d="M160 70 H178 L171 151 H167Z"/></g><g id="wash-arrow"><path d="M155 119 Q205 95 255 119" fill="none" stroke="#008e88" stroke-width="4" stroke-dasharray="5 5"/><text x="205" y="57" text-anchor="middle" fill="#00756d" font-size="20">重悬 · 分离 · 再收集</text></g><g id="transfer-arrow"><path d="M300 115 Q400 45 485 139" fill="none" stroke="#447381" stroke-width="3" stroke-dasharray="7 7"/><text x="405" y="72" text-anchor="middle" fill="#365563" font-size="19">液体转移</text></g>${[460,585,710].map((x,i)=>`<g><path d="M${x-40} 210 V330 Q${x} 384 ${x+40} 330 V210" fill="#ffffff" stroke="#8ba2ac" stroke-width="3"/><path id="fraction-liquid-${i}" d="M${x-37} 257 H${x+37} V329 Q${x} 378 ${x-37} 329Z" fill="${['#deebfa','#e3edf0','#caeee1'][i]}" opacity="0"/><text x="${x}" y="400" text-anchor="middle" fill="#233e4a" font-size="21">${['FT','W1–W4','E1 / E2'][i]}</text><text x="${x}" y="429" text-anchor="middle" fill="#536b76" font-size="17">${['未结合液','洗液（分管）','洗脱液（分管）'][i]}</text></g>`).join('')}<g id="particles"></g></svg><div class="anim-controls"><button id="anim-prev" aria-label="上一步">上一步</button><button id="anim-play" class="button">播放动画</button><button id="anim-next" aria-label="下一步">下一步</button><button id="anim-reset">重播</button><span id="anim-counter"></span></div><div id="anim-timeline" class="anim-timeline"></div><p class="anim-caption">粒子数量、比例、速度、大小均为示意，不代表真实回收率。洗涤与两轮洗脱被压缩展示；FT/W 的保留属于你们的分段研究设计。</p></div><aside class="anim-story"><p id="anim-phase" class="eyebrow"></p><h3 id="anim-title"></h3><p id="anim-body"></p><div class="anim-key" id="anim-key"></div><h4>这一步用什么</h4><p id="anim-tools"></p><div class="anim-scene"><img id="anim-scene-image" src="main_bench_preview.png" alt="当前场景中的编号器材"></div><p id="anim-station" class="anim-caption"></p><h4>场景已有外观，执行仍需验证</h4><p id="anim-gap"></p><a id="anim-sop" href="#workflow">查看详细步骤与器材</a></aside></div>`;
let phase=0,timer=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const scene=document.querySelector('#science-svg');
const particleRoot=document.querySelector('#particles');
const items=[];
for(const [type,n] of [['bead',9],['target',12],['background',18]])for(let i=0;i<n;i++){
 const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.classList.add('anim-particle');
 g.innerHTML=type==='bead'?'<circle r="10" fill="#c17b25" stroke="#855315" stroke-width="2"/>':type==='target'?'<circle r="6" fill="#10a572" stroke="#055e44" stroke-width="2"/><path d="M-2 0H2M0 -2V2" stroke="white" stroke-width="1.5"/>':'<rect x="-4" y="-4" width="8" height="8" rx="1" fill="#4686cf"/>';
 particleRoot.append(g);items.push({g,type,i});
}
function cluster(i){return [276-(i%3)*14,215+Math.floor(i/3)*23]}
function dispersed(i,offset=0){return [139+(i*43+offset)%127,164+(i*31+offset)%126]}
function receiver(i,x){return [x-25+(i*17)%50,278+(i*13)%49]}
function location(type,i,p){
 if(type==='bead')return p<2||p===4?dispersed(i,13):cluster(i);
 if(type==='target'){
  if(p===0)return dispersed(i,27);
  if(i<2)return p<3?dispersed(i,29):receiver(i,460);
  if(i===2&&p>=4)return receiver(i,585);
  if(p===1||p===4){const a=dispersed((i-3+9)%9,13);return[a[0]+11,a[1]-6]}
  if(p===2||p===3){const a=cluster((i-3+9)%9);return[a[0]-9,a[1]-7]}
  if(p===5)return dispersed(i,24);
  if(p>=6){if(i===11){const a=cluster(2);return[a[0]-8,a[1]-8]}return receiver(i,710)}
 }
 if(type==='background'){
  if(p<3)return dispersed(i,3);
  if(i<13)return receiver(i,460);
  if(p===3){const a=cluster(i%9);return[a[0]-5,a[1]+8]}
  if(i<17)return receiver(i,585);
  return p>=6?receiver(i,710):dispersed(i,3);
 }
}
function render(){
 const s=phases[phase];document.querySelector('#anim-phase').textContent=`第 ${phase+1} / 8 幕`;
 for(const [id,val]of [['anim-title',s.title],['anim-body',s.body],['anim-key',s.key],['anim-tools',s.tools],['anim-gap',s.gap],['anim-station',`查看图中器材编号，与上方清单对应。当前为外观代理，操作能力按假设可用。`]])document.getElementById(id).textContent=val;
 document.querySelector('#anim-svg-desc').textContent=s.body+' '+s.key;
 document.querySelector('#anim-counter').textContent=`${phase+1} / 8`;
 document.querySelector('#anim-scene-image').src=[1,7].includes(phase)?'instruments_preview.png':'main_bench_preview.png';
 document.querySelector('#anim-prev').disabled=phase===0;document.querySelector('#anim-next').disabled=phase===7;
 document.querySelector('#magnet').style.opacity=[2,3,5,6,7].includes(phase)?1:0;
 document.querySelector('#pipette').style.opacity=[3,4,6].includes(phase)?1:0;
 document.querySelector('#wash-arrow').style.opacity=phase===4?1:0;
 document.querySelector('#transfer-arrow').style.opacity=[3,4,6].includes(phase)?1:0;
 const destination=phase===4?585:phase===6?710:460;
 document.querySelector('#transfer-arrow path').setAttribute('d',`M300 115 Q${(300+destination)/2} 45 ${destination} 195`);
 document.querySelector('#transfer-arrow text').setAttribute('x',(300+destination)/2);
 document.querySelector('#reaction-liquid').style.opacity=[3,6,7].includes(phase)?.12:1;
 for(let i=0;i<3;i++)document.querySelector('#fraction-liquid-'+i).style.opacity=phase>=[3,4,6][i]?1:0;
 items.forEach(({g,type,i})=>{const xy=location(type,i,phase);g.style.transform=`translate(${xy[0]}px,${xy[1]}px)`;g.style.transition=reduced?'none':'transform 1.3s ease-in-out'});
 scene.classList.toggle('is-mixing',phase===1&&!reduced);
 document.querySelector('#anim-timeline').innerHTML=phases.map((x,i)=>`<button data-phase="${i}" aria-pressed="${i===phase}">${i+1}. ${x.short}</button>`).join('');
 document.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>{stop();phase=+b.dataset.phase;render()});
 document.querySelector('#anim-sop').onclick=()=>{document.querySelector('#search').value='';document.querySelector('#filter').value='all';selected=s.sop;window.dispatchEvent(new Event('labos-step-select'));};
}
function stop(){clearInterval(timer);timer=null;document.querySelector('#anim-play').textContent='播放动画'}
function play(){if(timer){stop();return}if(phase===7)phase=0;render();document.querySelector('#anim-play').textContent='暂停';timer=setInterval(()=>{if(phase<7){phase++;render()}if(phase===7)stop()},6000)}
document.querySelector('#anim-play').onclick=play;
document.querySelector('#anim-prev').onclick=()=>{stop();phase=Math.max(0,phase-1);render()};document.querySelector('#anim-next').onclick=()=>{stop();phase=Math.min(7,phase+1);render()};document.querySelector('#anim-reset').onclick=()=>{stop();phase=0;play()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});render();
})();
