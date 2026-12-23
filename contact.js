"use strict";
let form, fields;
let map, marker, mapError=false, feedback="ready";
function renderContact(){
  document.title=t("Contact Us","联系我们")+" | FlexSense";
  const labels={
    "h1":t("Contact Us","联系我们"),
    "#address-label":t("Address","联系地址"),
    "#address":t("No. 29 Suzhou Street, Haidian District, Beijing","北京市海淀区苏州街29号"),
    "#postal-label":t("Postal code","邮政编码"),
    "#email-label":t("Email","联系邮箱"),
    ".maps-link":t("Open in Amap ↗","在高德地图中打开 ↗"),
    "form h2":t("Send us a message","给我们留言"),
    "form button":t("Send Message","发送邮件")
  };
  for(const [key,value] of Object.entries(labels))$(key).textContent=value;
  const names=t(["Name","Email","Subject","Message"],["姓名","联系邮箱","邮件主题","邮件内容"]);
  fields.forEach((field,i)=>field.previousElementSibling.textContent=names[i]);
  showFeedback();
  if(!map&&window.L)initializeMap();
  $("#map").ariaLabel=t("Beijing Bayi School","北京市八一学校");
  if(marker){
    const name=t("Beijing Bayi School","北京市八一学校");
    marker.getElement().ariaLabel=name;
    marker.setPopupContent(name+"<br>"+labels["#address"]);
    for(const [key,label] of [["in",t("Zoom in","放大")],["out",t("Zoom out","缩小")]]){
      const button=$(".leaflet-control-zoom-"+key);
      button.title=button.ariaLabel=label;
    }
  }
  mapStatus();
}
function mapStatus(){
  $("#map-status").textContent=!map&&!mapError?t("Loading map…","正在加载地图…"):mapError?t("Map unavailable. Open in Amap above.","地图暂时无法加载，请点击上方链接打开高德地图。"):t("Ctrl + scroll to zoom","按住 Ctrl 滚动缩放");
}
function initializeMap(){
  // Amap POI B000A4BC2B and its tiles both use GCJ-02.
  const school=[39.977762,116.304184];
  map=L.map("map",{zoomControl:false,scrollWheelZoom:false,attributionControl:false}).setView(school,16);
  L.control.zoom({position:"topright"}).addTo(map);
  L.control.attribution({prefix:false}).addTo(map);
  const tiles=L.tileLayer("https://webst01.is.autonavi.com/appmaptile?style=7&x={x}&y={y}&z={z}",{
    maxZoom:18,minZoom:4,attribution:'<a href="https://www.amap.com/">© 高德地图</a>'
  });
  tiles.on("tileerror",()=>{mapError=true;mapStatus()});
  tiles.on("tileload",()=>{mapError=false;mapStatus()});
  tiles.addTo(map);
  const icon=L.divIcon({className:"school-pin",iconSize:[30,30],iconAnchor:[15,35],popupAnchor:[0,-34]});
  marker=L.marker(school,{icon}).addTo(map).bindPopup("北京市八一学校");
  $("#map").addEventListener("wheel",e=>{
    if(!e.ctrlKey||!e.deltaY)return;
    e.preventDefault();
    map.setZoomAround(map.mouseEventToContainerPoint(e),map.getZoom()-Math.sign(e.deltaY));
  },{passive:false});
  new ResizeObserver(()=>map.invalidateSize()).observe($("#map"));
}
function showFeedback(){
  $("#feedback").textContent={
    ready:t("All fields are required. Confirm sending in your email app.","所有字段均为必填。请在邮件客户端中确认发送。"),
    missing:t("Please complete all fields.","请填写所有必填项。"),
    invalid:t("Enter a valid email address.","请输入有效的邮箱地址。"),
    draft:t("Send the draft in your email app. If it didn’t open, use the email address above.","请在邮件客户端中发送草稿。若未打开，请使用上方邮箱联系。")
  }[feedback];
}
function initContact(){
  form=document.querySelector("form");
  fields=Array.from(form.querySelectorAll("input,textarea"));
  prepareMap().then(()=>{
    if (!form.closest("main").hidden) renderContact();
  }).catch(()=>{mapError=true;mapStatus()});
  form.oninput=e=>{e.target.removeAttribute("aria-invalid");feedback="ready";showFeedback()};
  form.onsubmit=e=>{
    e.preventDefault();
    const bad=fields.find(f=>!f.value.trim()||!f.validity.valid||
      (f.type==="email"&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)));
    if(bad){
      feedback=bad.value.trim()?"invalid":"missing";
      bad.setAttribute("aria-invalid","true");
      bad.focus();showFeedback();return;
    }
    const [sender,email,subject,message]=fields.map(f=>f.value.trim());
    const body=[message,"",sender,email].join("\n").replace(/\n/g,"\r\n");
    feedback="draft";showFeedback();
    location.href=$("#recipient").href+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(body);
  };
}
