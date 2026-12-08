/* A32993 explanatory choreography; no robot execution or chemistry prediction. */
(()=>{'use strict';
const api=window.instrumentAnimationData;
if(!api)return;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let state,frames,p;
function begin(id,extra={}){state={...api.programs['02'].initial,mode:'tio-column',spin:0,lid:1,rotorCover:0,flow:0,columnLiquid:0,receiverLiquid:0,bound:0,buffer:'未加液',receiver:'A · 预处理/洗液',parameter:'尚未运行',purpose:'上样前准备',source:'肽样品',showDest:false,stage:id,...extra};frames=[];p=api.programs[id]={title:tio2Steps.find(s=>s[0]===id)[1],principle:tio2Notes[id],initial:{...state},frames,manual:TIO2_MANUAL};}
function add(title,detail,patch={},duration=3){const from={...state};state={...state,...patch};frames.push({title,detail,from,to:{...state},duration});}
function pass(buffer,param,{purpose='置换柱床液体',receiver=state.receiver,bound=state.bound,retain=false}={}){
 add('从柱顶加入'+buffer,'用普通移液器加到柱顶，不能把 Spin Tip 接到移液器上反复抽吸。',{buffer,columnLiquid:.8,flow:0,purpose,receiver,parameter:param});
 add('装入 10 号离心机并配平','柱、适配器和 2 mL 管组成一个单元，对置配平；实际型号组合需实物检查。',{lid:1,spin:0,rotorCover:0});
 add('安装转子盖，再关闭机盖','从 24 号停放座取回转子盖。5425 R 手册要求离心柱使用转子盖；转子盖和仪器机盖是两个部件。',{rotorCover:1,lid:0});
 add('离心过柱 · '+param,'剖面显示液体经填料进入下方收集管。图示时间与流速不代表真实离心过程。',{spin:1,flow:1,columnLiquid:0,receiverLiquid:retain?Math.min(.85,state.receiverLiquid+.35):.55,bound},5);
 add('等待转子完全停止','保持盖锁定，转速降为零后再开盖。',{spin:0,lid:0,flow:0});
 add('开机盖、移走转子盖，再取组件','已完全停转；转子盖放回 24 号座，按本阶段身份处理流穿液。',{lid:1,rotorCover:0});
}
begin('T01',{mode:'tio-inventory'});
add('核对 A32993 包装与手册','确认 TiO₂ Spin Tip，不把 Fe–NTA、磁性 TiO₂ 或其他柱型号视为同一产品。');
add('核对输入样品','干燥、净化肽样品；参考起始量 0.5–3 mg。');
add('区分收集管 A、B、C','A 接预处理/洗液；B 接上样流穿液并用于回加；C 接洗脱产物。');
add('确认转子与耗材适配','核实 2 mL 管、柱适配器、组件高度与配平，不能由动画外形推断可装载。');
begin('T02',{mode:'tio-sample',liquid:0,tubeCaption:'原样品管',buffer:'150 µL 结合/平衡液'});
add('取出原样品管','样品已干燥；只使用原样品管，无额外收集管。');
add('加入 150 µL 结合/平衡液','用合适量程移液器与新枪头加液。',{liquid:.65});
add('充分溶解样品','必要时借助带管架的涡旋器；避免未溶颗粒堵柱。',{motion:'vortex'});
add('可选核查 pH','用 pH 试纸核对 pH < 3；实际采样和检测方法需验证。',{motion:'none',parameter:'可选：pH < 3'});
begin('T03');add('装配柱、适配器与管 A','Spin Tip 通过适配器固定在 2 mL 收集管口；不使用磁架。');pass('20 µL Wash Buffer','3,000 × g · 2 min');
begin('T04');pass('20 µL Binding/Equilibration Buffer','3,000 × g · 2 min');add('弃预处理流穿液，保留管 A','旧液去废液容器，空管 A 留待洗柱步骤使用。',{receiverLiquid:0});
begin('T05',{receiver:'B · 第一次流穿液',purpose:'目标肽结合'});add('换新管 B','把同一已平衡柱和适配器转到新的 2 mL 管 B。');pass('150 µL 肽样品','1,000 × g · 5 min',{purpose:'目标肽结合',bound:.6});add('保留第一次流穿液','管 B 中的液体还要再次上柱，不能倒入废液。');
begin('T06',{receiver:'B · 同一样品流穿液',receiverLiquid:.55,bound:.6,purpose:'再次结合'});
add('取回管 B 中第一次流穿液','同一份样品回加，不另取一份新样品。',{receiverLiquid:0,columnLiquid:0,buffer:'第一次流穿液（暂在移液器中）',returnFlow:1});
pass('第一次流穿液（回加同一柱）','1,000 × g · 5 min',{purpose:'再次结合',bound:.8});
add('第二次流穿液可保留为 FT','原厂允许保留供分析；明确 FT 标签。',{returnFlow:0,receiver:'B · FT（第二次流穿液）'});
begin('T07',{bound:.8});add('将柱组件放回管 A','管 A 是预处理后已倒空并保留的收集管。');
['Binding/Equilibration Buffer','Wash Buffer','Binding/Equilibration Buffer','Wash Buffer'].forEach((buffer,i)=>{add(`洗柱 ${i+1}/4：核对试剂顺序`,'四次顺序为结合/平衡液、洗涤液、结合/平衡液、洗涤液。',{round:`缓冲液洗柱 ${i+1} / 4`,receiverLiquid:0});pass('20 µL '+buffer,'3,000 × g · 2 min',{purpose:'去除非特异保留物'});});
begin('T08',{bound:.8,round:'水洗 · 第 5 个洗涤分段'});pass('20 µL LC–MS 级水','3,000 × g · 2 min',{purpose:'水洗'});
begin('T09',{bound:.8});
add('取出已停止的柱组件','准备换成专收洗脱产物的新管 C。');
add('用干净实验室纸轻触柱底','仅吸去柱底多余液滴；不触碰柱床或将填料完全晾干。',{blot:1});
add('转入新管 C','确认低吸附管与样品标签；不沿用废液收集管 A。',{blot:0,receiver:'C · 洗脱产物',receiverLiquid:0});
add('确认 SpeedVac 可接收','预先安排后续立即干燥，避免洗脱液在高 pH 条件下等待。');
begin('T10',{bound:.8,receiver:'C · 合并洗脱液',purpose:'洗脱产物'});
for(let i=1;i<=2;i++){add(`洗脱 ${i}/2：保留同一管 C`,'两轮洗脱流出液默认汇集到同一管；分管测定属于研究扩展。',{round:`洗脱 ${i} / 2`});pass('50 µL Phosphopeptide Elution Buffer','1,000 × g · 5 min',{purpose:'收集目标肽',bound:i===1?.3:0,retain:true});}
add('立即交接真空干燥','不能将样品储存在洗脱缓冲液中。');
begin('T11',{mode:'vacuum',remaining:.7,load:0,lid:1});
add('立即将管 C 交接 SpeedVac','洗脱缓冲液的高 pH 可能导致磷酸基团损失，需及时除去。');
add('装入适配转子并核对配平','07–09 号浓缩仪、泵和冷阱配套运行。',{load:1});
add('合盖并锁定','装载检查完成后关闭仪器盖，暂不启动。',{lid:0,spin:0,vacuum:0});
add('运行真空浓缩','按设备程序运行；不以动画时长判定干燥。',{spin:1,vacuum:1});
add('样品干燥','液面变化仅作示意，实际终点需验证。',{remaining:0},5);
add('停转并恢复常压','完全停止并恢复常压后才能开盖。',{spin:0,vacuum:0});
add('开盖取出同一管 C','保持样品身份，准备重溶。',{lid:1,load:0});
begin('T12',{mode:'tio-sample',liquid:0,tubeCaption:'原洗脱收集管 C',buffer:'0.1% 甲酸',parameter:'50 µL；起始量 < 1 mg 时 25 µL'});
add('核对起始肽量','由起始量选择重溶体积，不能不分条件套用固定体积。');
add('向原管 C 加入 0.1% 甲酸','通常 50 µL；起始量不足 1 mg 时 25 µL。',{liquid:.6});
add('使干燥产物充分溶解','本路线不默认追加 C18 清理步骤。',{motion:'vortex'});
add('按检测方法交接','核对进样瓶/内插管、样品序列和检测文件；图中不输出谱图或回收率。',{motion:'none',parameter:'交接 LC–MS · 分析方法另行配置'});
const txt=(x,y,t,size=18)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="#193a48">${esc(t)}</text>`;
window.drawTio2Operation=(s,t)=>{
 const sample=s.mode==='tio-sample',inventory=s.mode==='tio-inventory';
 let body='';
 if(sample){const dx=s.motion==='vortex'?Math.sin(t*28)*4:0;body=`<g transform="translate(${460+dx} 330)"><path d="M-55 -145H55L45 0Q0 60 -45 0Z" fill="#eefaff" stroke="#5b8191" stroke-width="4"/><path d="M-43 ${-100*s.liquid}H43L37 0Q0 46 -37 0Z" fill="#5db8c1" opacity=".65"/>${txt(0,-55,'样品',23)}</g>${txt(460,410,s.tubeCaption,22)}${txt(460,110,s.buffer,22)}${txt(460,450,s.parameter,18)}`;}
 else{
 body=`${txt(430,84,inventory?'先识别这套离心组件':s.purpose,24)}<path d="M340 130H520L490 290H370Z" fill="#e4f2f5" stroke="#638391" stroke-width="4"/><path d="M350 150H510L501 ${175+45*s.columnLiquid}H359Z" fill="#79b8cd" opacity="${s.columnLiquid}"/><path d="M365 235H495L487 275H373Z" fill="#c4ac7b" stroke="#9d895e" stroke-width="2"/><g opacity="${s.bound}">${[385,405,425,445,465,480].map((x,i)=>`<circle cx="${x}" cy="${247+i%2*14}" r="5" fill="#8359ba"/>`).join('')}</g><rect x="318" y="281" width="224" height="17" rx="5" fill="#748f9a"/><path d="M337 304H523L510 405Q430 465 350 405Z" fill="#e4f2f5" stroke="#638391" stroke-width="3"/><path d="M350 ${410-s.receiverLiquid*100}H510V405Q430 455 350 405Z" fill="${s.purpose==='收集目标肽'?'#9b7ac5':'#64b5c5'}" opacity=".7"/><path d="M430 272V375" stroke="#278f9f" stroke-width="5" stroke-dasharray="7 8" stroke-dashoffset="${-t*30}" opacity="${s.flow}"/>${txt(430,480,s.receiver,20)}${txt(170,200,'TiO₂ Spin Tip',20)}${txt(168,235,'固定填料，留在柱内',16)}${txt(170,294,'离心柱适配器',18)}${txt(170,372,'2 mL 低吸附收集管',18)}<path d="M270 200H335M270 291H315M275 370H334" stroke="#84a1ad" stroke-width="2"/><g transform="translate(715 232)"><circle r="72" fill="#d5e6ec" stroke="#638391" stroke-width="4"/><g transform="rotate(${s.spin?t*150:0})">${[0,60,120,180,240,300].map(a=>`<circle cx="${Math.cos(a*Math.PI/180)*45}" cy="${Math.sin(a*Math.PI/180)*45}" r="10" fill="#548493"/>`).join('')}</g></g>${txt(715,340,'10 号离心机',20)}${txt(715,372,s.parameter,17)}${txt(715,402,s.spin?'运行中 · 剖面示意':'完全停转后才能开盖',15)}${txt(715,425,s.rotorCover?'转子盖已安装 · 机盖关闭':'转子盖停放在 24 号座',15)}${txt(430,112,s.buffer,16)}`;
 if(s.returnFlow)body+=`<path d="M540 395Q605 210 527 163" fill="none" stroke="#8a5cbd" stroke-width="4" stroke-dasharray="8 6"/>${txt(675,115,'同一份流穿液回加柱顶',17)}`;
 if(s.blot)body+=`<rect x="369" y="292" width="123" height="21" fill="white" stroke="#b6c9cf"/>${txt(695,453,'干净实验室纸轻触柱底',17)}`;
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 510" role="img" aria-label="${esc(s.purpose)}"><rect width="920" height="510" rx="12" fill="#eef4f9"/>${txt(460,35,'A32993 · 离心柱动作示意 · 非真实仿真执行',17)}${body}</svg>`;
};
})();
