"use strict";
const labels={solicitado:"Solicitud recibida",confirmado:"Confirmado",comprando:"Comprando tu pedido",recogiendo:"En recojo",en_camino:"En camino",entregado:"Entregado",cancelado:"Cancelado",recibido:"Recibido",en_proceso:"En preparación",listo:"Listo para salir"};
const form=document.getElementById("consulta"),result=document.getElementById("resultado"),btn=form.querySelector("button");
function show(text,error=false){result.classList.toggle("error",error);result.textContent=text}
form.addEventListener("submit",async e=>{
 e.preventDefault();if(btn.disabled)return;
 const code=document.getElementById("codigo").value.trim().toUpperCase();
 let phone=document.getElementById("celular").value.trim().replace(/[\s()+-]/g,"");
 if(/^519\d{8}$/.test(phone))phone=phone.slice(2);
 if(!/^GRA-[A-F0-9]{8}$/.test(code)||!/^9\d{8}$/.test(phone)){show("Revisa el código GRA y el celular de 9 dígitos.",true);return}
 btn.disabled=true;show("Consultando…");
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
   const r=await fetch("https://sdjbxrcampyrdyejivyg.supabase.co/functions/v1/grafi-pages-status",{method:"POST",headers:{"Content-Type":"application/json",apikey:"sb_publishable_-Pn_XL3k9jhcr-Z13UxIEw_EGA243C6"},body:JSON.stringify({code,phone}),cache:"no-store",signal:controller.signal});
   const data=await r.json();
   if(!r.ok){show(r.status===429?"Espera un minuto y vuelve a consultar.":"No se pudo consultar. Intenta nuevamente.",true);return}
   if(data.status===null){show("No encontramos un pedido con esos datos. Revisa el código y el celular.",true);return}
   const status=Object.hasOwn(labels,data.status)?labels[data.status]:null;
   if(status)show("Estado actual: "+status);else show("El estado aún no está disponible.",true);
 }catch{show("No se pudo consultar. Revisa tu conexión e intenta nuevamente.",true)}
 finally{clearTimeout(timer);btn.disabled=false}
});
window.addEventListener("pagehide",()=>{form.reset();show("")});