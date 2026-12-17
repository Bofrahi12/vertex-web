// Shared behaviour — everything reads name / WhatsApp / phone / zones from CONFIG (js/config.js).
(function(){
  const C = window.CONFIG; if(!C) return;
  const wa = (msg)=> "https://wa.me/"+C.whatsapp+"?text="+encodeURIComponent(msg||C.defaultMessageAr);
  document.querySelectorAll("[data-name]").forEach(e=>e.textContent=C.name);
  document.querySelectorAll("[data-phone]").forEach(e=>e.textContent=C.phoneDisplay);
  document.querySelectorAll("[data-tel]").forEach(e=>{if(e.getAttribute("href")!==C.phoneHref)e.setAttribute("href",C.phoneHref);});
  document.querySelectorAll("[data-wa]").forEach(e=>{const u=wa(e.getAttribute("data-wa-msg"));if(e.getAttribute("href")!==u)e.setAttribute("href",u);});
  // zones select
  document.querySelectorAll("[data-zones-select]").forEach(sel=>{
    C.zones.forEach(z=>{const o=document.createElement("option");o.value=z.fr+" — "+z.ar;o.textContent=z.ar+" · "+z.fr;sel.appendChild(o);});
  });
  // zones grids
  document.querySelectorAll("[data-zones-grid]").forEach(g=>{
    C.zones.forEach(z=>{
      const a=document.createElement("a"); a.className="zone-card"; a.href="zones-livraison-tanger.html";
      a.setAttribute("data-wa-zone",z.ar);
      a.innerHTML='<span class="zone-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-5.5-7-11a7 7 0 1 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></span><span><strong>'+z.ar+'</strong><small dir="ltr">'+z.fr+'</small></span>';
      a.addEventListener("click",ev=>{ev.preventDefault(); window.open(wa("السلام، أريد الاستفسار عن توصيل دواء إلى حي "+z.ar+" ("+z.fr+") في طنجة. أفهم أن هذه الرسالة استفسار وليست تأكيد طلب."),"_blank");});
      g.appendChild(a);
    });
  });
  // Hero inquiry form — WhatsApp message is an INQUIRY, never a confirmed order.
  // Pure validation, exported for tests: medicine (or rx-photo intent), zone,
  // and an explicit prescription choice are all required.
  function validateInquiry(v){
    const errors=[];
    if(!v.medicine && v.rx!=="yes") errors.push("اكتب اسم الدواء، أو اختر «نعم، عندي وصفة» إلا غادي ترسل صورة الوصفة.");
    if(!v.zone) errors.push("اختر الحي ديالك.");
    if(v.rx!=="yes" && v.rx!=="no") errors.push("اختر واش عندك وصفة طبية ولا لا — هاد الاختيار ضروري.");
    return errors;
  }
  window.PharmaLivValidateInquiry=validateInquiry;
  const form=document.getElementById("orderForm");
  if(form){
    const out=document.getElementById("waPreview");
    const errBox=document.getElementById("formError");
    const values=()=>{ const rx=form.querySelector('input[name="rx"]:checked');
      return {medicine:(form.medicine.value||"").trim(),notes:(form.notes.value||"").trim(),
              zone:form.zone.value||"",rx:rx?rx.value:""}; };
    const build=()=>{ const v=values();
      let lines=["السلام، أريد الاستفسار عن توصيل دواء في طنجة.",
                 "أفهم أن هذه الرسالة استفسار وليست تأكيد طلب — التأكيد يكون فقط بعد ردكم والتأكد من التوفر والوصفة وإمكانية التوصيل."];
      if(v.medicine) lines.push("الدواء: "+v.medicine);
      if(v.notes) lines.push("ملاحظات: "+v.notes);
      if(v.zone) lines.push("الحي: "+v.zone);
      lines.push(v.rx==="yes" ? "عندي وصفة طبية — سأرسل صورتها هنا في واتساب."
                              : "أصرّح أن هذا الدواء لا يحتاج وصفة طبية.");
      return wa(lines.join("\n")); };
    const showErrors=(errors)=>{
      if(errBox) errBox.textContent=errors.join(" ");
      form.medicine.setAttribute("aria-invalid", errors.some(e=>e.includes("اسم الدواء"))?"true":"false");
      form.zone.setAttribute("aria-invalid", errors.some(e=>e.includes("الحي"))?"true":"false");
      return errors.length===0; };
    const track=(n)=>{try{if(window.umami&&window.umami.track)window.umami.track(n);}catch(e){}};
    const attempt=()=>{ const errors=validateInquiry(values());
      if(!showErrors(errors)){ track("form_validation_error"); const first=form.querySelector('[aria-invalid="true"]')||form.querySelector('input[name="rx"]');
        if(first) first.focus(); return false; }
      track("form_inquiry_open"); window.open(build(),"_blank"); return true; };
    form.addEventListener("input",()=>{ if(errBox&&errBox.textContent) showErrors(validateInquiry(values())); });
    form.addEventListener("change",()=>{ if(errBox&&errBox.textContent) showErrors(validateInquiry(values())); });
    form.addEventListener("submit",e=>{e.preventDefault(); attempt();});
    if(out) out.addEventListener("click",e=>{e.preventDefault(); attempt();});
  }
  // Reveal on scroll
  const io=("IntersectionObserver" in window)? new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in"); io.unobserve(en.target);}}),{threshold:.12}):null;
  document.querySelectorAll(".reveal").forEach(el=>{ if(io) io.observe(el); else el.classList.add("in"); });
  const y=document.getElementById("year"); if(y) y.textContent=new Date().getFullYear();
})();
