let selected='T01';
let activeRoute=new URLSearchParams(location.search).get('route')==='fenta'?'fenta':'tio2';
if(activeRoute==='fenta')selected='01';
const nav=document.querySelector('#stepnav'),detail=document.querySelector('#detail');
const badgeClass=s=>s==='待补柱式资产'?'missing':'proxy';
function syncRoute(){
 const route=protocolRoutes[activeRoute];
 document.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.route===activeRoute)));
 document.querySelector('#route-context').innerHTML=`<strong>${route.label} · ${route.product}</strong><p>${route.description}</p><a href="${route.manual}" target="_blank" rel="noopener">查看本路线原厂手册</a>${activeRoute==='tio2'?' · <a href="tio2-protocol.json" download>下载柱式 SOP JSON</a>':''}`;
 document.querySelectorAll('[data-fe-only]').forEach(el=>{el.hidden=activeRoute!=='fenta'});
 document.querySelector('#route-fe-note').hidden=activeRoute==='fenta';
 document.querySelectorAll('[data-tio-only]').forEach(el=>{el.hidden=activeRoute!=='tio2'});
 const isTio=activeRoute==='tio2',rows=isTio?window.TIO2_TWIN_EQUIPMENT:equipment;
 document.querySelector('#equipmentRows').innerHTML=rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
 document.querySelector('#equipment h2').textContent=isTio?'TiO₂ 场景：21 个编号器材工位':'Fe–NTA 场景：18 件器材编号';
 document.querySelector('#equipment .sectionhead p:last-child').textContent=isTio?'沿用已有器材号，新增 19–24；磁架、端对端旋转器和 C18 工位从柱式场景移除。A/B/C 是收集管流程身份，与器材编号不同。':'这里的编号和 SOP 阶段对应独立保留的 Fe–NTA 场景。';
 const hero=document.querySelector('.hero figure');hero.querySelector('a').href=isTio?'tio2-scene.png':'scene.png';hero.querySelector('img').src=isTio?'tio2-scene.png':'scene.png';hero.querySelector('img').alt=isTio?'TiO₂ 过柱场景：Franka、编号工位、离心机与辅助设备':'独立保留的 Fe–NTA 磁珠场景';
 hero.querySelector('figcaption').textContent=(isTio?'TiO₂ v0.4':'Fe–NTA v0.2')+' · Isaac Sim 实际渲染 · 非原厂 CAD';
}
function render(){
 window.disposeOperationDemo?.();syncRoute();
 const route=protocolRoutes[activeRoute],q=document.querySelector('#search').value.toLowerCase(),filter=document.querySelector('#filter').value;
 const list=route.steps.filter(s=>s.join(' ').toLowerCase().includes(q)&&(filter==='all'||s[7]===filter));
 if(!list.some(s=>s[0]===selected))selected=list[0]?.[0];
 document.querySelector('#count').textContent=`${route.label} · ${list.length} / ${route.steps.length} 个阶段`;
 nav.innerHTML=list.map(s=>`<button class="step" data-id="${s[0]}" aria-pressed="${s[0]===selected}"><span>${s[0]}</span><span>${s[1]}<small>${s[7]} · ${s[2]}</small></span></button>`).join('');
 const s=list.find(s=>s[0]===selected);
 if(!s){detail.innerHTML='<h3>没有匹配阶段</h3><p>更换关键词或选择全部阶段。</p>';return}
 const page=activeRoute==='tio2'?(+s[0].slice(1)<=2?1:2):(+s[0]>=11?2:1);
 const coverage=activeRoute==='tio2'?'USD 外观已覆盖 · 操作能力假设':'外观已覆盖 · 功能假设';
 detail.innerHTML=`<div class="detailtop"><span class="detailnum">${route.label} / ${s[0]}</span><span class="badge ${badgeClass(s[7])}">${coverage}</span></div><h3>${s[1]}</h3><p>${s[3]}</p>${activeRoute==='tio2'?`<p class="route-purpose">${tio2Notes[s[0]]}</p>`:''}<section id="instrument-operation" aria-label="本步器材操作动画"></section><div class="row"><strong>依据与参考条件 · ${route.product}</strong><p>${s[2]}<br>${s[4]}</p></div><div class="row equipment"><strong>这一步需要的器材与耗材</strong><p>${s[5]}</p></div><div class="row"><strong>当前仿真场景对应位置</strong><p>${s[6]}</p></div><div class="row gap"><strong>当前场景与能力假设</strong><p>${s[8]}</p></div><div class="row"><strong>后续真实执行需要验证</strong><p>${s[9]}</p></div><a href="${route.manual}#page=${page}" target="_blank" rel="noopener">查阅本路线原厂手册（研究扩展另行标注）</a>`;
 window.mountOperationDemo?.(selected);
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{selected=b.dataset.id;render()});
}
window.selectProtocolRoute=function(route,id){
 if(!protocolRoutes[route])return;
 activeRoute=route;selected=id||protocolRoutes[route].steps[0][0];
 document.querySelector('#search').value='';document.querySelector('#filter').value='all';
 const url=new URL(location.href);url.searchParams.set('route',route);history.replaceState(null,'',url);render();
};
document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>window.selectProtocolRoute(b.dataset.route));
document.querySelector('#search').addEventListener('input',render);document.querySelector('#filter').addEventListener('change',render);
document.querySelector('#export').onclick=()=>{
 const route=protocolRoutes[activeRoute];
 const rows=[['路线','参考型号','原厂手册','阶段','名称','依据','操作','条件','器材耗材','场景对象','状态','当前场景与能力假设','后续真实执行验证'],...route.steps.map(s=>[route.label,route.product,route.manual,...s])];
 const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=`OMICS001_${activeRoute}_SOP.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
render();
window.addEventListener('labos-step-select',()=>{activeRoute='fenta';render()});
