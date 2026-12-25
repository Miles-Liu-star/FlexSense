"use strict";
let form, fields;
let feedback="ready";
function renderContact(){
  document.title=t("Contact Us","联系我们")+" | FlexSense";
  const labels={
    "h1":t("Contact Us","联系我们"),
    "#address-label":t("Address","联系地址"),
    "#address":t("No. 29 Suzhou Street, Haidian District, Beijing","北京市海淀区苏州街29号"),
    "#postal-label":t("Postal code","邮政编码"),
    "#email-label":t("Email","联系邮箱"),
    ".maps-link":t("Open in Google Maps ↗","在 Google 地图中打开 ↗"),
    "form h2":t("Send us a message","给我们留言"),
    "form button":t("Send Message","发送邮件")
  };
  for(const [key,value] of Object.entries(labels))$(key).textContent=value;
  const names=t(["Name","Email","Subject","Message"],["姓名","联系邮箱","邮件主题","邮件内容"]);
  fields.forEach((field,i)=>field.previousElementSibling.textContent=names[i]);
  showFeedback();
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
