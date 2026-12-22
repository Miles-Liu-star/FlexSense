"use strict";


const $ = selector => document.querySelector(selector);


const page = $("main").id.replace("-page","") || "index";
const contactPage = !!$("#contact-page");
function preference(store,key,fallback){
  try{return window[store].getItem(key) || fallback}catch{return fallback}
}
function remember(store,key,value){
  try{window[store].setItem(key,value)}catch{/* Keep the in-memory preference. */}
}
let zh = preference("sessionStorage","flexLang","en")==="zh";
let theme = preference("localStorage","theme","light");
let count = 1000;
const t = (en,cn) => zh ? cn : en;
const explanation = (title,body) => `<h3>${title}</h3><p>${body}</p>`;
const fold = (title,body,id="") => `<details ${id?'id="'+id+'"':""}><summary>${title}</summary>${body}</details>`;
const tag = text => '<div class="tag">'+text+'</div>';

function render(){
  const expanded = Array.from(document.querySelectorAll("details"), el=>el.open);
  document.documentElement.lang = zh ? "zh-CN" : "en";
  document.documentElement.dataset.theme = theme || "light";
  document.title=t("FlexSense | Wearable sweat sensor","FlexSense | 可穿戴汗液传感器");
  $("#language").ariaLabel=t("Language","语言");
  $("#menu").ariaLabel=t("On this page","本页导航");
  $("#links").ariaLabel=$("#menu").ariaLabel;
  $("nav").ariaLabel=t("Main navigation","主导航");
  for(const button of document.querySelectorAll("[data-lang]")){
    button.setAttribute("aria-pressed",button.dataset.lang===t("en","zh"));
  }
  document.dispatchEvent(new Event("language"));
  $(".contact").textContent = t("Contact Us","联系我们");
  const technology=t("How it works","工作原理"), cases=t("Usage Scenarios","使用场景"), research=t("Research","研究资料");
  for(const el of document.querySelectorAll("[data-zh]")){
    el.dataset.en ??= el.textContent;
    el.textContent=t(el.dataset.en,el.dataset.zh);
  }
  $("#theme").textContent=theme==="dark"?t("Light mode","浅色模式"):t("Dark mode","深色模式");
  if(contactPage){renderContact();return}
  if(page!=="index"){
    document.title=$('nav [aria-current="page"]').textContent+" | FlexSense";
    if(page!=="technology")return;
    renderTechnology(technology,research);
  }else{
    renderHome(cases);
  }
  document.querySelectorAll("details").forEach((el,i)=>el.open=!!expanded[i]);
}

function renderTechnology(technology,research){
  $("dialog button").ariaLabel=t("Close","关闭");
  $("#plus").ariaLabel=t("Zoom in","放大");
  $("#minus").ariaLabel=t("Zoom out","缩小");
  $("#sample-title").textContent=t("HP-FLEX-R1 · Sample assembly","HP-FLEX-R1 · 样例装配模型");
  $("#technology video").ariaLabel=t("FlexSense sample animation","FlexSense 样例展示动画");
  $("#hydrogel video").ariaLabel=t("Hydrogel animation","水凝胶展示动画");
  $("#story").innerHTML = tag(technology)+`<h2>${t("A fresh patch.<br>One reader.","更换贴片，保留读取器。")}</h2><p>${t("A soft hydrogel patch sits against the skin. The Bluetooth reader snaps onto it, so you can change the patch without replacing the electronics.","柔软的水凝胶贴片贴合皮肤，蓝牙读取器扣在贴片上。每次只需更换贴片，就能继续使用电子部件。")}</p>`+
    explanation(t("What the patch senses","贴片感知什么"),t("The design uses skin contact and temperature readings to estimate heat exposure. Comparing sweat at two points could help account for evaporation when estimating electrolyte loss.","设计通过皮肤接触和温度读数估计热暴露。对比两处汗液信号，有望在估算电解质流失时校正蒸发影响。"))+
    explanation(t("How alerts would work","提示如何工作"),t("The reader would check skin contact before evaluating changes in heat exposure. It could sound a local alert and sync the record later over Bluetooth.","读取器会先确认皮肤接触，再评估热暴露变化。设计支持本地声音提示，随后通过蓝牙同步记录。"));
  renderResearch(research);
}

function renderHome(cases){
  $("#intro h1").innerHTML=t("Your body talks <br>It translates","读懂汗水")+"<span>.</span>";
  $("#cases").innerHTML=tag(cases)+"<h2>"+t("When is it time to check in?","什么时候需要关注身体状态？")+"</h2>"+
    fold(t("Crew recovery","消防休整"),t("Heat builds up under turnout gear. A buzzer could prompt a crew check during a drill, and safety officers could compare alerts with rotation logs afterward.","防护服内的热量不断积聚。蜂鸣器可在演练中提示队员检查，安全员事后可对照轮换记录复盘。"))+
    fold(t("Hot work environments","高温作业"),t("Hands-free alerts could help workers notice changes without checking a phone. Supervisors could review heat exposure alongside breaks over a full shift.","声音提示让工人无需查看手机就能留意变化。主管可将整班的热暴露与休息安排对照。"))+
    fold(t("Personal training","个人训练"),t("A runner could compare sweat and salt loss on the same route at different times of day, using a fresh patch for each session.","跑者可以每次训练更换贴片，对比同一路线在不同时段的出汗和盐分流失情况。"))+
    "<h3>"+t("Proposed pricing model","拟议收费方式")+"</h3><p>"+t("Teams could purchase readers, replenish patches and subscribe to shift reporting. Optional fire department reporting is estimated at $900 per year. Pricing for personal readers and refills is still open.","机构可采购读取器、补充贴片并订阅班次报告。消防部门可选报告服务预计每年 900 美元。个人版及替换贴片价格待定。")+"</p>";
  $("#cases").insertAdjacentHTML("beforeend",`<a href="#pricing">${t("Estimate workplace costs","估算企业费用")} ↓</a>`);
  const photos=[
    ["crew",t("A firefighter resting after a drill","消防员在演练后休整")],
    ["heat",t("A steelworker on the production floor","钢厂工人在高温车间作业")],
    ["running",t("A runner on a riverside path at sunrise","跑者清晨沿河训练")]
  ];
  document.querySelectorAll("#cases details").forEach((item,i)=>{
    const [file,alt]=photos[i];
    item.insertAdjacentHTML("beforeend",`<img loading="lazy" decoding="async" width="1672" height="941" src="assets/${file}.webp" alt="${alt}">`);
  });
  renderPricing();
}

function renderResearch(title){
  const charts=["fig1_wear_verification_antispoof","fig2_foundry_8h_compliance","fig3_firefighter_flashover_rehab","fig4_monte_carlo_patent_evap"];
  const names=t(["Skin contact","Foundry shift","Firefighter recovery","Evaporation & uncertainty","Delivery stations"],["皮肤接触","铸造班次","消防休整","蒸发与不确定性","配送站点"]);
  const stations=[.77,.92,1.18,1.45,.84,1.62,2.01,.89,1.33,1.10,.79,1.74,1.28,.95,2.07,1.41,.88,1.56,1.05,.82];
  const figures=[0,1,2,3].map(i=>fold(names[i],
    `<button class="chart" aria-label="${t("Enlarge","放大")} ${names[i]}"><img loading="lazy" alt="${names[i]}" src="assets/${charts[i]}.png"></button>`+
    (i===1?fold(t("Sample shift log","班次示例"),"FND-2026-S8-B2 · "+t("5.417 hours in heat · 3 breaks","热暴露 5.417 小时 · 休息 3 次")):""))).join("");
  $("#research").innerHTML=tag(title)+`<h2>${t("Inside the simulations","模拟研究")}</h2>
    <p>${t("These models explore how the design might behave. Wear tests are still needed to validate electrolyte estimates and alerts.","这些模拟用于探索设计的可能表现。电解质估算和提醒功能仍需佩戴测试验证。")}</p>`+figures+
    fold(names[4],t("Simulated heat stress index by station","各站点模拟热应激指数")+'<div class="grid">'+stations.map((v,i)=>`<span style="background:rgba(0,166,178,${v/4})">S${i+1} · ${v.toFixed(2)}</span>`).join("")+'</div>')+
    `<a class="pdf" href="assets/数学建模.pdf" target="_blank" rel="noopener">${t("Full mathematical model (PDF, Chinese)","完整数学模型（PDF）")} ↗</a>`;
}
function renderPricing(){
  $("#pricing").innerHTML=`<div class="cost-wrap">
    ${tag(t("Pricing","费用估算"))}
    <h2>${t("Workplace cost calculator","企业费用计算器")}</h2>
    ${pricePlot("unit",t("First-year unit price","首年人均费用"),400,800)}
    ${pricePlot("total",t("First-year total cost","首年总费用"),0,1000000)}
    <div class="cost-controls">
      <label for="workers">${t("Workers","人数")} <output for="workers">${count}</output></label>
    </div>
    <input id="workers" type="range" min="${minWorkers}" max="${maxWorkers}" step="${workerStep}" value="${count}">
    <div class="estimate"><span>${t("Estimated first-year cost (CNY)","预计首年费用（人民币）")}</span>
      <strong id="amount" aria-live="polite"></strong>
    </div>
    <p id="total"></p>
  </div>`;
  $("#workers").oninput=e=>{count=+e.target.value;estimate()};
  estimate();
}
const minWorkers=25,maxWorkers=2000,workerStep=25;
const money=n=>"¥"+n.toLocaleString("en-US",{maximumFractionDigits:2});
const workerX=n=>100*(n-minWorkers)/(maxWorkers-minWorkers);
function quote(n){
  const reader=43.2, rate=n>=1000?36:n>=300?43.2:n>=100?50.4:57.6;
  const unit=reader+12*rate;
  return {reader,rate,unit,total:n*unit};
}
function pricePlot(key,title,low,high){
  const y=value=>100*(high-value)/(high-low);
  let path="",previous;
  for(let n=minWorkers;n<=maxWorkers;n+=workerStep){
    const current=quote(n),x=workerX(n);
    // Extend the previous tier up to the breakpoint, then drop vertically.
    if(previous && previous.unit!==current.unit){
      path+=" L"+x+" "+y(key==="unit"?previous.unit:n*previous.unit);
    }
    path+=(previous?" L":"M")+x+" "+y(current[key]);
    previous=current;
  }
  const ticks=[minWorkers,500,1000,1500,maxWorkers];
  return `<figure class="price-plot" data-key="${key}" data-low="${low}" data-high="${high}">
    <figcaption>${title} · CNY <small>${t("by worker count","按人数")}</small></figcaption>
    <div class="plot-area">
      ${[high,(high+low)/2,low].map(v=>`<span class="y-tick" style="top:${y(v)}%">${v>=1000?t(v===1000000?"1M":"500k",v/10000+"万"):v}</span>`).join("")}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" vector-effect="non-scaling-stroke"/></svg>
      <div class="guide"></div><b class="marker"></b><strong class="readout"></strong>
      ${ticks.map(n=>`<span class="x-tick" style="left:${workerX(n)}%">${n}</span>`).join("")}
    </div>
  </figure>`;
}
function estimate(){
  const prices=quote(count),{reader,rate}=prices;
  const x=workerX(count)+"%";
  $("#pricing").style.setProperty("--position",x);
  for(const plot of document.querySelectorAll("#pricing .price-plot")){
    const {key,low,high}=plot.dataset,value=prices[key];
    plot.style.setProperty("--point",100*(high-value)/(high-low)+"%");
    plot.querySelector(".readout").textContent=money(value);
  }
  $("output").value=count;
  $("#amount").textContent=money(prices.total);
  $("#total").textContent=t(
    `Includes one ${money(reader)} reader and ${money(rate)} per month per worker. Excludes patch refills.`,
    `每人一台 ${money(reader)} 的读取器，月费 ${money(rate)}，不含替换贴片。`);
}
function closeMenu(){
  $("#links").hidden=true;
  $("#menu").setAttribute("aria-expanded","false");
}
function reveal(){
  const id=location.hash.slice(1);
  if(page==="index" && ["technology","hardware","hydrogel","research","math","demo","videos"].includes(id)){
    location.replace("technology.html#"+id);return;
  }
  const el=document.getElementById(["math","demo","videos"].includes(id)?"research":id);
  if(el?.matches("details")) el.open=true;
  if(el?.matches("main > section,main > form"))el.classList.remove("pending");
  el?.scrollIntoView();
}
function closeProfiles(except){
  for(const button of document.querySelectorAll(".profile[aria-expanded=true]")){
    if(button!==except)button.setAttribute("aria-expanded","false");
  }
}
for(const button of document.querySelectorAll(".profile")){
  const setOpen=open=>{
    closeProfiles(button);
    button.setAttribute("aria-expanded",String(open));
  };
  button.onpointerenter=e=>{if(e.pointerType==="mouse")setOpen(true)};
  button.onpointerleave=e=>{if(e.pointerType==="mouse")setOpen(false)};
  button.onclick=e=>{if(e.pointerType!=="mouse")setOpen(button.ariaExpanded!=="true")};
  button.onblur=()=>setOpen(false);
  button.onkeydown=e=>{if(e.key==="Escape")setOpen(false)};
}
document.addEventListener("click",e=>{
  const item=e.target.closest("button,a");
  closeProfiles(item);
  if(item?.id==="menu" && $("#links").hidden){
    $("#links").hidden=false;
    item.setAttribute("aria-expanded","true");
    $("#links a").focus({preventScroll:true});
    return;
  }
  closeMenu();
  if(!item)return;
  if(item.dataset.lang||item.id==="theme"){
    const anchor=Array.from(document.querySelectorAll("main section"))
      .find(el=>el.getBoundingClientRect().bottom>$("header").offsetHeight);
    const top=anchor?.getBoundingClientRect().top;
    if(item.dataset.lang){zh=item.dataset.lang==="zh";remember("sessionStorage","flexLang",item.dataset.lang)}
    else {theme=theme==="dark"?"light":"dark";remember("localStorage","theme",theme)}
    render();
    if(anchor)window.scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:"instant"});
    if(item.id==="theme")$("#menu").focus({preventScroll:true});
  }else if(item.matches(".chart")){
    $("dialog img").src=item.firstChild.src;
    $("dialog img").alt=item.firstChild.alt;
    $("dialog").showModal();
  }else if(item.hash && document.getElementById(item.hash.slice(1))?.matches("details")){
    document.getElementById(item.hash.slice(1)).open=true;
  }
});
if($("dialog"))$("dialog").onclick=()=>$("dialog").close();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#links").hidden){closeMenu();$("#menu").focus()}});
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    target.classList.remove("pending");
    observer.unobserve(target);
  }
},{rootMargin:"0px 0px -6% 0px"});
function animateSections(){
  observer.disconnect();
  for(const el of document.querySelectorAll("#sample-model,#story,#cases,#wear,#research,[data-reveal]")){
    el.classList.toggle("pending",el.getBoundingClientRect().top>innerHeight*.94);
    observer.observe(el);
  }
}
window.addEventListener("pageshow",e=>{
  if(!e.persisted)return;
  closeMenu();
  zh=preference("sessionStorage","flexLang",zh?"zh":"en")==="zh";
  theme=preference("localStorage","theme",theme);
  render();
});
window.onhashchange=reveal;
render();
animateSections();
if(location.hash)reveal();
