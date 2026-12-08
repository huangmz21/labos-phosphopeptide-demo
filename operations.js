/* Instrument choreography for explanation. No robot commands or physical solver. */
(()=>{
'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const base={mode:'bench',tx:400,ty:440,cap:1,liquid:.55,beads:0,magnet:0,pellet:0,px:80,py:205,tip:0,tipLiquid:0,tipBeads:0,destBeads:0,plunger:0,sourceLiquid:.8,destLiquid:0,wasteLiquid:.08,sourceCap:0,sourceTilt:0,tubeTilt:0,lid:1,load:0,spin:0,vacuum:0,balance:0,needle:0,scan:0,signal:0,motion:'none',source:'试剂',dest:'收集管',round:'',status:'准备',bcolor:'#c77d26',color:'#35a3b8',device:'',remaining:.6};
const programs={};let frames, current;
function start(id,title,principle,initial={}){current={...base,...initial};frames=[];programs[id]={title,principle,initial:{...current},frames};}
function f(title,detail,patch={},duration=2.6){const from={...current};current={...current,...patch};frames.push({title,detail,from,to:{...current},duration});}
function mountTip(wide=false){f(wide?'装配宽口枪头':'换用新枪头','移液器垂直对准枪头架并装上合适枪头。图中枪头被放大，连接细节依具体工具而定。',{px:80,py:360,tip:1,tipLiquid:0,plunger:0,status:wide?'宽口枪头':'新枪头'});}
function transfer({from=180,to=400,src='sourceLiquid',dst='liquid',amount=.3,what='液体',into='反应管',wide=false,newTip=true,keepWet=false}={}){
 if(newTip)mountTip(wide);
 f(`枪头进入${what}`,`从上方接近，再让枪头浅入液面；图示深度不作为实际移液高度。`,{px:from,py:440-15-75*current[src]+8,plunger:1});
 const left=Math.max(keepWet?.08:0,current[src]-amount);
 f(`吸取${what}`,'缓慢吸液；观察枪头内液柱增加。真实吸液速度、量程和体积需按所用移液器验证。',{[src]:left,py:440-15-75*left+8,tipLiquid:.8,tipBeads:what.includes('磁珠')?1:0,plunger:0},3);
 f(`提起并移动到${into}`,'先离开液面、抬高，再横向移动，最后降到目标容器上方。',{px:to,py:373},3);
 f(`排入${into}`,'将液体排入指定容器，保持样品或分段身份。液柱高度仅表示相对变化。',{[dst]:Math.min(.9,current[dst]+amount),tipLiquid:0,tipBeads:0,...(what.includes('磁珠')?(to===400?{beads:1}:{beads:0,destBeads:1}):{}),plunger:1},3);
 f('退出并退掉枪头','先抬起，再在 17 号废枪头盒上方退头；不把用过的枪头放回枪头架。',{px:820,py:285,tip:0,plunger:0},2.8);
}
function separate(){
 f('把反应管放上磁力架','竖直转移反应管，让它进入磁架的管位；磁铁位于图中右侧。',{tx:460,magnet:1,motion:'none',tubeTilt:0},3);
 f('等待磁珠聚到靠磁铁的管壁','保持管体稳定，珠团集中到右侧。实际等待时间应以设备和样品分离完成为准。',{pellet:1,status:'珠团在右侧'},3.3);
}
function takeSupernatant(dest,amount=.55){
 current.dest=dest;
 mountTip();
 f('从珠团对侧接近上清液','枪头从左侧进入上清液；右侧橙色珠团留在管壁，避免触碰或吸走。',{px:438,py:440-15-75*current.liquid+5},3);
 f('吸走上清，保留湿润磁珠','液面下降，珠团留在管内。这里的残余液量是示意，磁珠不可被故意抽干。',{liquid:.08,py:424,tipLiquid:.8,plunger:0},3.4);
 const waste=dest==='废液';
 f(`提起并移到${dest}`,`储存液/平衡液去废液；实验分段进入带有身份的收集管。此幕目标：${dest}。`,{px:waste?780:690,py:waste?375:373},3);
 f(`排出到${dest}`,'液体离开枪头，进入对应容器。磁珠仍留在磁架上的反应管内。',{[waste?'wasteLiquid':'destLiquid']:Math.min(.9,(waste?current.wasteLiquid:current.destLiquid)+amount),tipLiquid:0,plunger:1},3);
 f('退头，准备下一次操作','在废枪头盒上方退掉用过的枪头。',{px:820,py:285,tip:0,plunger:0});
}
function wash(n,total,{water=false,collect=true}={}){
 f(`第 ${n}/${total} 轮：离开磁架`, '把管移出磁场后再加液重悬；不是在磁铁吸住珠团时直接完成混匀。',{mode:'bench',tx:400,magnet:0,pellet:0,source:water?'MS 级水':'结合/洗涤液',sourceLiquid:.85,destLiquid:0,dest:collect?(water?'W4':`W${n}`):'废液',round:water?'水洗 · W4':`第 ${n} / ${total} 轮`,cap:1},3);
 transfer({amount:.45,what:water?'MS 级水':'洗涤液',into:'反应管'});
 f('盖紧管盖','混匀前闭合管盖，防止液体飞溅。',{cap:0});
 f('放到涡旋器橡胶杯上','反应管底部对准 06 号涡旋器的橡胶杯，保持受控接触。',{mode:'vortex',tx:400,ty:300},3);
 f('短暂涡旋，使磁珠重新悬起','管底作小幅快速偏心运动，液体随之混合。与端对端旋转器的整管翻转不同。',{motion:'vortex',status:'短暂混匀'},3.8);
 f('停止，取回反应管并开盖','先停止涡旋，取回反应管，再打开管盖。',{mode:'bench',motion:'none',tx:400,ty:440,cap:1},3);
 separate();takeSupernatant(collect?(water?'W4':`W${n}`):'废液',.4);
}
function dry(kind){
 f('打开已停止的浓缩仪','07 号 SpeedVac 与 08 号真空泵、09 号冷阱配套。这里展示通用机构，不代表指定型号按钮。',{mode:'vacuum',lid:1,load:0,spin:0,vacuum:0,status:'开盖 · 待装载'},3);
 f('把样品管放入适配转子','样品管按仪器要求固定和配平；干燥时管口需符合设备规定的通气状态。',{load:1,cap:1,status:'已装载'},3);
 f('合上并锁定仪器盖','确认管体固定与装载条件，盖好仪器后才能运行。',{lid:0,status:'盖已关闭'},2.8);
 f('转子运行，建立真空','转子旋转；蒸气经冷阱捕集，真空泵维持低压。低压促进溶剂蒸发，不等同于烘箱加热。',{spin:1,vacuum:1,status:'浓缩中'},4);
 f('溶剂减少，保留肽样品',`${kind}的液面逐渐降低；动画压缩时间，不预测干燥时长或终点。此操作对象是肽样品，不是磁珠。`,{remaining:0},4);
 f('结束，停转并释放真空','完成干燥后按机型流程停机、恢复常压，待转子停止再开盖。',{spin:0,vacuum:0,status:'停转 · 已恢复常压'},3);
 f('打开仪器，取出样品','取出干燥样品并维持标签对应关系。',{lid:1,load:0,status:'取出干燥样品'},3);
}
start('01','给样品建立身份，再加入标准肽','先明确每一管是谁，后面 FT / W / E 才能追溯到同一输入样品。',{mode:'scan',source:'标准磷酸肽',dest:'INPUT',liquid:.5});
f('给样品管贴标签','INPUT、对照、重复样本分别命名；动画示例只展示一份输入样。',{scan:0});
f('将条码朝向扫描头','18 号扫描站读取管身标签，并把身份关联到 04 号管位。',{scan:1,status:'INPUT 已登记'},3.5);
f('移到加标操作区','让标准肽和背景酶解物分别位于清楚标识的容器中。',{mode:'bench'});
transfer({amount:.15,what:'标准磷酸肽溶液',into:'输入样品管'});
f('盖好并记录加标','登记标准肽身份、实际加标量和输入样身份；此处不预设研究加标浓度。',{cap:0});
start('02','真空干燥后，用结合缓冲液重溶','同一支原样品管完成干燥和重溶：取出后直接向原管加入结合/洗涤液，本步不使用额外收集管。',{source:'结合/洗涤液',liquid:0,beads:0,tubeLabel:'样品',tubeCaption:'原样品管 · 干燥后在原管重溶'});
dry('输入样品');f('回到台面，准备重溶','把干燥后的原样品管放回台面，向同一管加入结合/洗涤液；没有转移到另一支收集管。',{mode:'bench',liquid:0,tx:400,ty:440,cap:1});transfer({amount:.6,what:'结合/洗涤液',into:'干燥肽样品管'});
f('盖好并混匀溶解','确认样品完全溶解；涡旋速度与时长按样品和设备确定。',{mode:'vortex',ty:300,cap:0,motion:'vortex'},3.5);
start('03','分配磁珠，再吸走储存液','宽口枪头转移磁珠悬液；磁架把珠留在管壁，移液器只带走上清液。',{source:'磁珠悬液',liquid:0,beads:0,dest:'新低吸附管'});
f('先让原瓶磁珠分散均匀','示意轻柔翻转密闭原瓶，避免只取到上层储存液；实际重悬方式遵循磁珠说明。',{sourceCap:1,motion:'invert-source'},3.8);
f('放稳原瓶并开盖','将瓶放稳再取液；使用适配量程的移液器。',{motion:'none',sourceCap:0});
transfer({amount:.6,what:'磁珠悬液',wide:true,into:'新低吸附反应管'});
f('悬液转移完成','橙色磁珠随悬液进入新管；这一幕只放大显示珠粒，不代表真实大小。',{beads:1},2);
separate();takeSupernatant('废液');
start('04','磁珠预洗：两轮缓冲液置换','尚未加入肽样品。反复加液、混匀和弃上清，是去掉残留储存液、换成结合环境；两轮操作不代表两次结合反应。',{beads:1,liquid:.08,pellet:1,tx:460,magnet:1});
wash(1,2,{collect:false});wash(2,2,{collect:false});
start('05','把平衡后的磁珠悬液加入肽样品','先重悬磁珠，再把悬液整体转移进样品；此处需要让磁珠离开原管。',{beads:1,liquid:.08,source:'结合/洗涤液',dest:'肽样品',destLiquid:.5});
transfer({amount:.45,what:'结合/洗涤液',into:'磁珠管'});
f('盖好管盖，短暂重悬','用涡旋器让磁珠均匀分散；转移磁珠悬液时使用宽口枪头。',{mode:'vortex',ty:300,cap:0,motion:'vortex'},3.5);
f('停止并开盖','移回台面后打开管盖，准备转移整份磁珠悬液。',{mode:'bench',ty:440,cap:1,motion:'none'});
transfer({from:400,to:690,src:'liquid',dst:'destLiquid',amount:.45,what:'重悬的磁珠',into:'肽样品管',wide:true});
f('磁珠与样品合到同一管','接收管中现在有肽样品和磁珠，下一步将盖好并旋转孵育。',{beads:0,status:'磁珠已转入样品'});
start('06','把密闭样品管夹在端对端旋转器上','整管不断翻转，促使磁珠和样品充分接触；它不是涡旋器，也不是磁架。',{mode:'rotator',load:0,cap:0,beads:1});
f('确认样品管盖紧','磁珠和样品已经在同一管中；旋转前检查管盖。',{cap:0,status:'密闭样品管'});
f('把管固定在转鼓夹具中','11 号旋转器：将密闭管安装并锁紧，避免翻转时脱落。',{load:1},3.5);
f('启动端对端翻转','转鼓带着整支管绕轴旋转，管内液体不断改变方向。示意速度不对应实际设备设定。',{spin:1,status:'室温孵育 · 实际 30 min'},6);
f('保持接触与孵育','30 min 被压缩成动画时间；计时完成属于实验事件，不能用动画播放时长代替。',{spin:1},4);
f('停止后取下样品管','先停止旋转，再解除夹具、取管，准备放到磁架。',{spin:0},3);
f('取管，转入磁分离','保持样品身份，下一步才打开管盖并收集 FT。',{load:0});
start('07','磁分离后，把未结合液收进 FT 管','磁珠及结合物留在右侧，未结合液进入独立 FT 管。',{beads:1,dest:'FT',liquid:.7});
separate();takeSupernatant('FT');
start('08','三轮缓冲液洗涤，每轮单独收集','重复使用的是留在反应管里的磁珠；W1、W2、W3 不能混成一管。',{beads:1,liquid:.08,pellet:1,tx:460,magnet:1});
for(let n=1;n<=3;n++)wash(n,3);
start('09','用 MS 级水洗一次，收进 W4','更换试剂身份，不遗漏第四个洗涤分段。',{beads:1,liquid:.08,pellet:1,tx:460,magnet:1});wash(1,1,{water:true});
start('10','两轮洗脱，分别收进 E1 和 E2','洗脱改变结合条件；磁分离后，这次要保留的是含目标肽的液体。',{beads:1,liquid:.08,source:'洗脱缓冲液'});
for(let n=1;n<=2;n++){
 f(`第 ${n}/2 轮：加入洗脱液前准备`,'让反应管离开磁场，并取一个独立的洗脱收集管。',{mode:'bench',tx:400,ty:440,magnet:0,pellet:0,cap:1,sourceLiquid:.8,destLiquid:0,dest:`E${n}`,round:`洗脱 ${n} / 2`,motion:'none'});
 transfer({amount:.45,what:'洗脱缓冲液',into:'磁珠反应管'});
 f('盖好后短暂涡旋','先合盖，再把反应管放到涡旋器上短暂混匀。',{mode:'vortex',ty:300,cap:0,motion:'vortex'},3.5);
 f('室温孵育 1 min','停止涡旋，放稳反应管并计时；绿色表示目标肽进入液相，不是实测浓度。',{mode:'bench',ty:440,motion:'none',color:'#28a47d',status:'实际 1 min · 时间压缩'},4);
 f('开盖，准备再次磁分离','在液体中释放的目标肽随洗脱液被收集。',{cap:1});separate();takeSupernatant(`E${n}`,.4);
}
start('11','离心沉降残余磁珠，再取上清','转子对称装载、盖合运行、完全停转后取管；取上清时避开底部沉淀。',{mode:'centrifuge',lid:1,load:0,balance:0,beads:1});
f('把洗脱样品放入转子','10 号微量离心机：使用适配管与转子。本示意展示推荐的离心清理路线。',{load:1});
f('对称放入匹配的平衡管','按转子要求配平实际负载；不是只放一支空管在对面。',{balance:1},3.5);
f('合盖并锁定','确认装载与配平后合盖；参考条件见下方 SOP。',{lid:0,status:'盖锁定'},3);
f('启动离心','转子加速旋转，残余珠粒沉降。参考 10,000 × g、1 min；动画转速不映射真实转速。',{spin:1,status:'10,000 × g · 1 min'},5);
f('完全停转后再开盖','先停转，再解除盖锁。',{spin:0,status:'已停止'},3);
f('开盖并取回样品','避免摇散沉淀；随后只转移上清液。',{lid:1,load:0},3);
f('回到台面，避开底部沉淀','底部橙色点表示可能的残余磁珠；不要把沉淀一起带走。',{mode:'bench',tx:400,ty:440,cap:1,pellet:2,liquid:.6,dest:'净化后样品',destLiquid:0});
transfer({from:385,to:690,src:'liquid',dst:'destLiquid',amount:.45,what:'上清液',into:'干净低吸附管',keepWet:true});
f('C18 路线需另按耗材方法配置','12 号 C18 枪头/捕集柱的平衡、结合、洗涤和洗脱依产品而定；本动画未将 C18 简化成“直接过滤”。',{status:'C18：另行配置具体方法'},4);
start('12','合并洗脱液，再真空浓缩','E1、E2 按分析设计合并到 POOL；需要分测时先保存独立等分试样。',{source:'E1',dest:'POOL',liquid:0,tx:400,sourceLiquid:.45});
transfer({amount:.35,what:'E1',into:'POOL 合并管'});
f('换成 E2，保留同一样本对应关系','此处仅展示合并支路；分测或留样策略由研究方案确定。',{source:'E2',sourceLiquid:.45});transfer({amount:.35,what:'E2',into:'同一 POOL 管'});dry('合并洗脱液');
start('13','重溶、转入进样瓶、交给自动进样器','机器人负责样品交接；LC–MS/MS 的分离、检测由分析仪器及方法完成。',{source:'0.1% 甲酸',dest:'进样瓶',liquid:0});
transfer({amount:.5,what:'重溶液',into:'干燥肽样品'});
f('盖好并使样品溶解','确认样品溶解后再转移，进样量按分析方法确定。',{mode:'vortex',ty:300,cap:0,motion:'vortex'},3.5);
f('返回台面，准备进样瓶','13 号进样瓶及内插管用于小体积样品；此处用放大剖面表示。',{mode:'bench',ty:440,cap:1,motion:'none'});
transfer({from:400,to:690,src:'liquid',dst:'destLiquid',amount:.4,what:'重溶样品',into:'进样瓶'});
f('盖好进样瓶，放入已登记的位置','把瓶放入自动进样器样品盘；瓶号与样品序列一一对应。',{mode:'lcms',load:1,needle:0,status:'样品位 A1'},3.5);
f('自动进样针下降取样','14 号自动进样器的针穿过瓶盖隔垫取样。这里示意仪器内部动作，不是让 Franka 直接插针。',{needle:1},4);
f('进样针回升，启动分析方法','样品经流路送入 LC，再进入质谱检测。流路和检测过程采用简化示意。',{needle:0,signal:1,status:'方法运行'},4);
start('14','把检测结果与各分段身份对应','这一步是数据分析操作：核对样本、读取结果、计算回收与损失；图中曲线不是实测。',{mode:'analysis',scan:0,signal:0});
f('导入 INPUT、FT、W、E 的样品表','核对样品身份、取样体积、稀释倍数及批次。',{scan:1,status:'身份匹配'},3.5);
f('关联 LC–MS/MS 结果','把检测文件逐个匹配到样品表；示意屏幕不含真实谱图或峰面积。',{signal:.4,status:'结果文件匹配'},4);
f('按校准与取样信息计算','逐肽比较输入量与分段回收量；不能把峰面积直接当回收率。',{signal:.7,status:'等待校准与观测'},4);
f('定位损失，安排复验','区分 FT 中未结合、W 中洗脱损失以及 E 中回收；没有实测数据时不输出实验通过结论。',{signal:1,status:'示意流程 · 无实验结果'},4);

// Show a separate receiving tube only in programs that actually transfer into it.
for(const p of Object.values(programs)){
 const showDest=p.frames.some(frame=>frame.to.destLiquid>frame.from.destLiquid||frame.to.destBeads>frame.from.destBeads);
 p.initial.showDest=showDest;
 for(const frame of p.frames){frame.from.showDest=showDest;frame.to.showDest=showDest;}
}

// Shaded, schematic equipment shapes in a common bench coordinate system.
const text=(x,y,s,size=18,color='#203c4b',anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`;
function tube(x,y,liquid,cap,label,{beads=0,pellet=0,color='#35a3b8',angle=0,scale=1}={}){
 let dots='';for(let i=0;i<12;i++){
 const scattered=[-17+(i*13)%36,-25-(i*19)%45],cluster=[21+(i%2)*3,-35-Math.floor(i/2)*4],bottom=[-8+(i%4)*5,-8-Math.floor(i/4)*4];
 const weight=pellet>1?pellet-1:pellet;
 const bx=pellet>1?mix(cluster[0],bottom[0],weight):mix(scattered[0],cluster[0],weight),by=pellet>1?mix(cluster[1],bottom[1],weight):mix(scattered[1],cluster[1],weight);
 dots+=`<circle cx="${bx}" cy="${by}" r="3.2" fill="#bf7625" opacity="${beads}"/>`;
 }
 const level=-15-75*clamp(liquid);
 return `<g transform="translate(${x} ${y}) scale(${scale})"><g transform="rotate(${angle} 0 -55)"><path d="M-31 -111 L-28 -28 Q-27 -12 0 0 Q27 -12 28 -28 L31 -111Z" fill="url(#op-glass)" stroke="#75949e" stroke-width="2.5"/><path d="M-26 ${level} H26 L24 -27 Q23 -15 0 -5 Q-23 -15 -24 -27Z" fill="${color}" opacity="${liquid>.01?.5:.03}"/>${dots}<path d="M-34 -111H34" stroke="#597781" stroke-width="4"/><path d="M-30 -109V-122H30V-109Z" fill="#d9eaf0" stroke="#597781" stroke-width="2" transform="rotate(${-100*cap} -30 -110)"/><path d="M-20 -99 L-18 -40" stroke="white" stroke-width="4" opacity=".85"/><rect x="-21" y="-78" width="42" height="23" rx="3" fill="white" opacity=".85"/>${text(0,-62,label,11)}</g></g>`;
}
function pipette(s){return `<g transform="translate(${s.px} ${s.py})"><rect x="-10" y="${-183+9*s.plunger}" width="20" height="25" rx="4" fill="#f6b34c"/><rect x="-24" y="-160" width="48" height="86" rx="18" fill="url(#op-body)" stroke="#42626f" stroke-width="2"/><rect x="-15" y="-140" width="30" height="25" rx="3" fill="#163e50"/>${text(0,-123,'μL',12,'#d4f3fa')}<path d="M-12 -76H12L6 -48H-6Z" fill="#72929d"/><path d="M-7 -48H7L2 0H-2Z" fill="#d5edf3" stroke="#5c7d88" stroke-width="1.7" opacity="${s.tip}"/><path d="M-4 -29H4L1 -3H-1Z" fill="${s.color}" opacity="${s.tipLiquid*s.tip}"/><g opacity="${s.tipBeads*s.tipLiquid}"><circle cx="0" cy="-15" r="2" fill="#b47a30"/><circle cx="0" cy="-23" r="2" fill="#b47a30"/></g><path d="M26 -145v38" stroke="#496773" stroke-width="5"/></g>`;}
function platform(x,y,w,h,title){return `<g><path d="M${x} ${y}l22 -16h${w}v${h}l-22 16Z" fill="#b0c5ce"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#op-body)" stroke="#839fa9" stroke-width="2"/>${text(x+w/2,y+h-16,title,16)}</g>`;}
function bench(s,t){
 const tilt=s.motion==='invert-source'?Math.sin(t*4)*75:s.sourceTilt;
 const tx=s.tx+(s.motion==='vortex'?Math.sin(t*37)*4:0);
 let out=platform(25,358,110,82,'03 枪头架');
 for(let i=0;i<6;i++)out+=`<path d="M${47+i*13} 363v-17h7v17" fill="#d3eff1" stroke="#6b929c"/>`;
 out+=tube(180,440,s.sourceLiquid,s.sourceCap,'试剂',{angle:tilt,beads:s.source==='磁珠悬液'?1:0});
 out+=text(180,475,s.source,16);
 if(s.magnet>0)out+=`<g opacity="${s.magnet}">${platform(418,400,98,43,'01 磁架')}<rect x="493" y="326" width="28" height="80" rx="5" fill="#d86458"/>${text(507,353,'N',18,'white')}<path d="M490 348 Q471 352 474 372 M490 360 Q480 365 480 382" fill="none" stroke="#d86458" stroke-dasharray="4"/></g>`;
 out+=tube(tx,s.ty,s.liquid,s.cap,s.tubeLabel||'反应',{beads:s.beads,pellet:s.pellet,color:s.color,angle:s.tubeTilt});
 out+=text(s.tx,475,s.magnet>.5?'珠团靠右 · 枪头从左侧吸液':(s.tubeCaption||'低吸附反应管'),15);
 if(s.showDest){out+=tube(690,440,s.destLiquid,1,s.dest,{color:s.color,beads:s.destBeads});out+=text(690,475,s.dest,16);}
 out+=`<path d="M752 360h55v18h10v65h-76v-65h11Z" fill="#f1ddc5" stroke="#ae9271" stroke-width="2"/><rect x="744" y="${436-s.wasteLiquid*45}" width="70" height="${s.wasteLiquid*45}" fill="#be9977" opacity=".6"/>${text(780,466,'16 废液',14)}`;
 out+=`<rect x="811" y="322" width="72" height="120" rx="7" fill="#d1dce3" stroke="#7895a2"/><ellipse cx="847" cy="322" rx="36" ry="10" fill="#364f60"/>${text(847,466,'17 废枪头',14)}`;
 if(s.tip<.1&&s.px>780)out+=`<path d="M838 345h9l-3 33h-3Z" fill="#adccd7" stroke="#617f8a"/>`;
 return out+pipette(s)+(s.pouring?`<path d="M${s.px} ${s.py}v${Math.max(8,425-75*(s.px>740?s.wasteLiquid:s.px>550?s.destLiquid:s.liquid)-s.py)}" fill="none" stroke="${s.color}" stroke-width="3" stroke-dasharray="4 5" stroke-dashoffset="${-t*32}"/>`:'');
}
function vortex(s,t){return platform(302,370,196,79,'06 涡旋器')+`<ellipse cx="400" cy="366" rx="55" ry="15" fill="#294250"/><path d="M376 346h48v22h-48Z" fill="#334f5d"/><circle cx="463" cy="409" r="13" fill="#385563"/><path d="M463 409l4 -8" stroke="white" stroke-width="3"/>`+tube(400+(s.motion==='vortex'?Math.sin(t*37)*5:0),346,s.liquid,0,'样品',{beads:s.beads,angle:s.motion==='vortex'?Math.sin(t*30)*6:0,color:s.color})+text(400,480,'封闭管底接触橡胶杯 · 小幅偏心振动',20);}
function rotator(s,t){
 const a=s.spin?t*85:0;
 return platform(227,404,348,49,'11 端对端旋转器')+`<path d="M265 404V259h30v145M505 404V259h30v145" fill="#94aebc"/><path d="M280 271H520" stroke="#5e7d8b" stroke-width="13"/><g transform="rotate(${a} 400 280)"><ellipse cx="400" cy="280" rx="91" ry="79" fill="url(#op-body)" stroke="#436776" stroke-width="6"/><path d="M326 270h148M326 290h148" stroke="#426a7b" stroke-width="9"/>${s.load>.99?tube(400,350,.6,0,'样品',{beads:1,scale:.95}):''}</g><circle cx="400" cy="280" r="12" fill="#244653"/>${s.load<1?tube(mix(690,400,s.load),mix(435,350,s.load),.6,0,'样品',{beads:1,scale:.95}):''}`+text(400,480,s.load>.5?'管盖闭合 · 管夹固定 · 整管翻转':'待装入密闭样品管',20);
}
function rotorInstrument(s,t,vacuum){
 const cx=360,cy=280,a=s.spin?t*320:0,open=s.lid;
 let out=platform(190,216,340,230,vacuum?'07 SpeedVac':'10 微量离心机');
 out+=`<ellipse cx="360" cy="280" rx="132" ry="65" fill="#2d4654"/><g transform="translate(${cx} ${cy}) scale(1 .48) rotate(${a})"><circle r="110" fill="#98adb7" stroke="#bfcfd6" stroke-width="10"/>`;
 for(let i=0;i<8;i++){const rad=i*Math.PI/4;out+=`<circle cx="${Math.cos(rad)*78}" cy="${Math.sin(rad)*78}" r="16" fill="#355361"/>`;if((i===0&&s.load>.1)||(i===4&&(vacuum?s.load>.1:s.balance>.1)))out+=`<circle cx="${Math.cos(rad)*78}" cy="${Math.sin(rad)*78}" r="12" fill="${i===4?'#b6d7f5':'#47bba8'}"/><circle cx="${Math.cos(rad)*78}" cy="${Math.sin(rad)*78}" r="6" fill="#e8f4f9"/>`;}
 out+='</g>';
 out+=`<g transform="translate(360 ${280-open*150}) scale(1 ${.45+open*.25})"><ellipse rx="142" ry="114" fill="#c5d6de" stroke="#65828e" stroke-width="5" opacity="${.55+open*.35}"/><ellipse rx="104" ry="78" fill="#a4bdcb" opacity="${open?.6:.3}"/></g>`;
 if(s.lid>.5&&s.load<.99)out+=tube(mix(650,438,s.load),mix(430,283,s.load),s.remaining,vacuum?1:0,'样品',{scale:mix(.8,.25,s.load)});
 out+=`<rect x="241" y="367" width="201" height="40" rx="5" fill="#1c4655"/>${text(342,393,s.status,14,'#b9f3dc')}`;
 if(vacuum){out+=platform(598,253,110,151,'09 冷阱')+platform(760,311,120,95,'08 泵');out+=`<path d="M530 342H574V311H600M710 312H740V350H760" fill="none" stroke="#6c909e" stroke-width="9"/><path d="M530 342H574V311H600M710 312H740V350H760" fill="none" stroke="#b5ede3" stroke-width="3" stroke-dasharray="6 8" stroke-dashoffset="${s.vacuum?-t*35:0}"/><ellipse cx="651" cy="273" rx="30" ry="13" fill="#b5dbe8"/>`;
 out+=tube(666,225,s.remaining,1,'剖面',{scale:.7});out+=text(666,90,'样品溶剂变化（放大）',16);}
 else{out+=tube(655,384,.5,0,'样品',{beads:1,pellet:2})+tube(780,384,.5,0,'平衡');out+=text(720,431,'转子中的配对管（放大）',16);}
 out+=text(360,480,open>.5?'开盖装载 / 完全停转后取样':'封闭运行 · 内部转子为结构示意',19);
 return out;
}
function scanScene(s,t){return platform(540,367,154,75,'18 条码站')+`<path d="M575 366v-89h25v89" fill="#688897"/><rect x="537" y="242" width="122" height="61" rx="16" fill="url(#op-body)" stroke="#537581"/><rect x="545" y="253" width="45" height="32" rx="5" fill="#b9484f"/>`+tube(400,440,.6,0,'INPUT')+`<g opacity="${s.scan}"><path d="M545 269L400 360L423 385Z" fill="#f56069" opacity=".17"/><path d="M398 ${358+Math.sin(t*5)*8}h39" stroke="#e9404f" stroke-width="2"/></g>`+text(440,478,'管身标签朝向扫描器，身份关联到管位',20);}
function lcms(s,t){return platform(99,221,270,220,'14 自动进样器')+platform(448,220,150,220,'LC 模块')+platform(680,186,170,254,'MS 检测')+`<rect x="135" y="251" width="193" height="143" rx="8" fill="#173d50"/>${tube(232,380,.55,0,'A1',{scale:.65})}<path d="M153 270H295" stroke="#a5c1d2" stroke-width="9"/><path d="M232 270v${30+s.needle*46}" stroke="#d9edf5" stroke-width="4"/><path d="M370 301H447M598 301H680" stroke="#6795a5" stroke-width="6"/><path d="M370 301H447M598 301H680" stroke="#5de1be" stroke-width="3" stroke-dasharray="6 6" stroke-dashoffset="${s.signal?-t*28:0}"/><rect x="469" y="251" width="108" height="50" rx="5" fill="#173d50"/>${text(523,281,'LC 方法',18,'#b6eedd')}<rect x="700" y="239" width="130" height="95" rx="5" fill="#173d50"/>${text(765,289,'MS 采集',18,'#b6eedd')}`+text(460,480,'进样瓶编号 → 样品序列 → 检测文件',20);}
function analysis(s){return `<rect x="157" y="134" width="604" height="286" rx="14" fill="#294c60"/><rect x="177" y="154" width="564" height="240" rx="6" fill="#f2f8fa"/><path d="M428 420v35h-70v15h200v-15h-70v-35" fill="#6d929e"/>${text(460,188,'15 分析工作站 · 仅为数据流程示意',20)}${['INPUT','FT','W1–W4','E1 / E2'].map((x,i)=>`<rect x="${201+i*133}" y="213" width="118" height="48" rx="6" fill="#d9e8ed"/>${text(260+i*133,244,x,17)}${s.scan?text(260+i*133,288,'身份匹配',14,'#188269'):''}`).join('')}<path d="M213 358h487" stroke="#9bb5bf"/><path d="M213 348h50l10 -15l12 15h30l10 -30l10 30h40l10 -57l10 57h68l10 -35l10 35h105" fill="none" stroke="#1b9f90" stroke-width="2" opacity="${s.signal}"/>${text(460,384,'曲线仅作图形示意，无实测数据与回收率',14,'#6a7f88')}`;}
function draw(s,t){
 if(s.mode.startsWith("tio-") && window.drawTio2Operation)return window.drawTio2Operation(s,t);
 let content=s.mode==='bench'?bench(s,t):s.mode==='vortex'?vortex(s,t):s.mode==='rotator'?rotator(s,t):s.mode==='vacuum'?rotorInstrument(s,t,true):s.mode==='centrifuge'?rotorInstrument(s,t,false):s.mode==='scan'?scanScene(s,t):s.mode==='lcms'?lcms(s,t):analysis(s);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 510" role="img" aria-label="${esc(s.status)}"><defs><linearGradient id="op-body" x2=".9" y2="1"><stop stop-color="#f6fbfd"/><stop offset=".65" stop-color="#d7e5eb"/><stop offset="1" stop-color="#b2cbd5"/></linearGradient><linearGradient id="op-glass"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".5" stop-color="#c4e7f2" stop-opacity=".35"/><stop offset="1" stop-color="#a9cbd6" stop-opacity=".6"/></linearGradient></defs><rect width="920" height="510" rx="12" fill="#eaf3f7"/><path d="M0 407L920 407V510H0Z" fill="#dce8ed"/><path d="M0 407H920" stroke="#b4cbd4"/>${text(25,34,'器材动作示意 · 时间与尺寸均已简化',16,'#4b6c7c','start')}${text(894,34,s.round,17,'#146c6a','end')}${content}</svg>`;
}
function sample(frame,t,elapsed){
 const p=ease(t),s={...frame.to};s.pouring=/^排[入出]/.test(frame.title)&&t>.05&&t<.95;
 for(const k in s)if(typeof s[k]==='number'&&typeof frame.from[k]==='number')s[k]=mix(frame.from[k],s[k],p);
 // Move a pipette along lift / translate / lower waypoints, never through tube walls.
 const dx=frame.to.px-frame.from.px;
 if(Math.abs(dx)>30){if(t<.25){s.px=frame.from.px;s.py=mix(frame.from.py,185,ease(t/.25));}else if(t<.75){s.px=mix(frame.from.px,frame.to.px,ease((t-.25)/.5));s.py=185;}else{s.px=frame.to.px;s.py=mix(185,frame.to.py,ease((t-.75)/.25));}}
 // Keep attached tip during travel; attachment/ejection happens at the endpoint.
 if(frame.from.tip!==frame.to.tip)s.tip=t>.85?frame.to.tip:frame.from.tip;
 if(frame.from.tx!==frame.to.tx)s.ty-=Math.sin(Math.PI*t)*65;
 if(frame.title.startsWith('吸取')){const x=frame.to.px;const level=x<250?s.sourceLiquid:s.liquid;s.py=440-15-75*level+8;}
 if(frame.title==='吸走上清，保留湿润磁珠')s.py=440-15-75*s.liquid+5;
 return s;
}
let active=null;
window.disposeOperationDemo=()=>{if(active){cancelAnimationFrame(active.raf);active=null;}};
window.mountOperationDemo=function(id){
 window.disposeOperationDemo();const host=document.getElementById('instrument-operation'),p=programs[id];if(!host||!p)return;
 const total=p.frames.reduce((v,f)=>v+f.duration,0),offsets=[0];p.frames.forEach(f=>offsets.push(offsets.at(-1)+f.duration));
 let cursor=0,playing=false,speed=1,last=null,currentIndex=-1;
 host.innerHTML=`<div class="op-heading"><span class="label">器材动作示意 · ${p.frames.length} 个小动作</span><h4>${esc(p.title)}</h4><p>${esc(p.principle)}</p></div><div class="op-screen"></div><div class="op-caption" aria-live="polite"><strong class="op-action"></strong><p class="op-description"></p></div><div class="op-controls"><button class="op-prev">上个动作</button><button class="op-play button">播放本步</button><button class="op-next">下个动作</button><button class="op-replay">重播</button><label>速度<select class="op-speed" aria-label="动画速度"><option value="0.5">0.5 倍</option><option value="1" selected>1 倍</option><option value="1.5">1.5 倍</option><option value="2">2 倍</option></select></label></div><label class="op-progress-label">本步进度 <span class="op-time"></span><input class="op-progress" type="range" min="0" max="${total}" step="0.05" value="0" aria-label="拖动查看本步动作"></label><div class="op-action-list" aria-label="本步所有动作">${p.frames.map((f,i)=>`<button data-action="${i}" aria-pressed="false"><b>${i+1}</b>${esc(f.title)}</button>`).join('')}</div><p class="op-disclaimer">依据原厂富集流程绘制的通用器材动作示意。省略了持管者/夹具，器材不会自行移动；未模拟接触、碰撞、液体动力学或 Franka 控制。数字对应场景器材编号。<a href="${p.manual||MANUAL}" target="_blank" rel="noopener">原厂流程依据</a></p>`;
 const q=sel=>host.querySelector(sel),buttons=[...host.querySelectorAll('[data-action]')];
 function paint(){
  let i=p.frames.findIndex((f,i)=>cursor<offsets[i+1]);if(i<0)i=p.frames.length-1;
  const frame=p.frames[i],fraction=clamp((cursor-offsets[i])/frame.duration),s=sample(frame,fraction,cursor);
  q('.op-screen').innerHTML=draw(s,cursor);
  q('.op-progress').value=cursor;q('.op-time').textContent=`${Math.floor(cursor)} / ${Math.ceil(total)} 秒（演示）`;
  if(i!==currentIndex){currentIndex=i;q('.op-action').textContent=`动作 ${i+1} / ${p.frames.length} · ${frame.title}`;q('.op-description').textContent=frame.detail;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));const b=buttons[i],list=q('.op-action-list');if(b&&(b.offsetTop<list.scrollTop||b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight))list.scrollTop=Math.max(0,b.offsetTop-list.clientHeight/2);}
  q('.op-prev').disabled=i===0;q('.op-next').disabled=i===p.frames.length-1;
  q('.op-play').textContent=playing?'暂停':'播放本步';
 }
 function tick(now){if(!active||active.host!==host)return;if(playing&&last!==null){cursor=Math.min(total,cursor+Math.min((now-last)/1000,.1)*speed);if(cursor>=total)playing=false;paint();}last=now;active.raf=requestAnimationFrame(tick);}
 function jump(i){playing=false;cursor=offsets[Math.max(0,Math.min(p.frames.length-1,i))];paint();}
 q('.op-play').onclick=()=>{if(cursor>=total)cursor=0;playing=!playing;last=null;paint()};
 q('.op-prev').onclick=()=>jump(currentIndex-1);q('.op-next').onclick=()=>jump(currentIndex+1);
 q('.op-replay').onclick=()=>{cursor=0;playing=true;last=null;paint()};
 q('.op-progress').oninput=e=>{playing=false;cursor=+e.target.value;paint()};q('.op-speed').onchange=e=>speed=+e.target.value;
 buttons.forEach(b=>b.onclick=()=>jump(+b.dataset.action));
 active={host,raf:null,pause(){playing=false;paint()}};paint();active.raf=requestAnimationFrame(tick);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)active.pause()});
// Data-only inspection hook: never initiates scene or robot execution.
window.instrumentAnimationData={programs,sample,draw};
})();
