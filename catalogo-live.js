/* Actualización progresiva desde un proyecto dedicado de Supabase.
   Sin conexión, se conservan los precios y servicios originales del sitio. */
"use strict";
(()=>{
 const cfg=window.BN_CATALOG_CONFIG||{};
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url||"")||!/^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_.-]+)$/.test(cfg.publishableKey||""))return;
 const status=document.getElementById("catalog-sync-status");
 const show=(state,message)=>{if(!status)return;status.hidden=false;status.dataset.state=state;status.textContent=message;};
 show("pending","Comprobando los precios del catálogo en línea…");
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),8000);
 fetch(cfg.url+"/rest/v1/bn_services?select=id,name,price_clp,duration,description&is_active=eq.true&order=display_order.asc,id.asc",{
  headers:{apikey:cfg.publishableKey},cache:"no-store",signal:controller.signal
 }).then(async result=>{
  if(!result.ok)throw Error("Error de lectura de Supabase");
  return result.json()
 }).then(rows=>{
  const originals=new Map((Array.isArray(window.INITIAL_SERVICES)?window.INITIAL_SERVICES:[]).map(s=>[s.id,s]));
  if(!(Array.isArray(rows)&&originals.size===27&&rows.length<=originals.size&&
    rows.every(r=>r&&originals.has(r.id)&&originals.get(r.id).name===r.name&&
      (r.price_clp===null||(Number.isInteger(r.price_clp)&&r.price_clp>=0&&r.price_clp<=2000000))&&
      typeof r.duration==='string'&&r.duration.trim().length>0&&r.duration.length<=60&&
      typeof r.description==='string'&&r.description.length<=1200)&&
    new Set(rows.map(r=>r.id)).size===rows.length))throw Error("Catálogo remoto inválido");
  window.dispatchEvent(new CustomEvent("bn:catalog-updated",{detail:rows}));
  show("current",rows.length?"Precios obtenidos del catálogo en línea. Confirma el valor final al reservar.":"El catálogo en línea no tiene servicios activos en este momento.");
  // La portada OnePage renderiza el catálogo mediante app.js.
  // No se mantienen páginas comerciales duplicadas.
 }).catch(()=>{
  // Never pretend stale static values were confirmed against the live catalog.
  show("offline","No fue posible confirmar los precios en línea. Los valores visibles son referenciales; confirma el precio por WhatsApp antes de reservar.");
 }).finally(()=>clearTimeout(timeout))
})();