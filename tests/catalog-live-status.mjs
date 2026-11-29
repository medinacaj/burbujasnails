import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../catalogo-live.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const fixture={window:{}};
vm.runInNewContext(readFileSync(new URL('../data.js',import.meta.url),'utf8'),fixture,{timeout:1000});
const identities=JSON.parse(JSON.stringify(fixture.window.INITIAL_SERVICES));
const all=identities.map(s=>({id:s.id,name:s.name,duration:s.duration,description:s.description,price_clp:s.price==='Consultar'?null:Number(s.price.replaceAll('.',''))}));

async function simulate({configured=true,rows=null,fail=false}={}){
 const status={hidden:true,dataset:{},textContent:''};
 const events=[];
 let calls=0;
 const window={
   INITIAL_SERVICES:identities,
   BN_CATALOG_CONFIG: configured
     ? {url:'https://catalog-test.supabase.co',publishableKey:'sb_publishable_test123'}
     : {url:'',publishableKey:''},
   dispatchEvent:e=>events.push(e),
 };
 const fetch=async()=>{calls++;if(fail)throw Error('offline');return {ok:true,json:async()=>rows};};
 const context={
   window, document:{getElementById:id=>id==='catalog-sync-status'?status:null},
   fetch, AbortController, setTimeout,clearTimeout,
   CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail;}}
 };
 vm.runInNewContext(source,context,{timeout:1000});
 await new Promise(resolve=>setImmediate(resolve));
 await new Promise(resolve=>setImmediate(resolve));
 return {status,events,calls};
}

test('sin una base dedicada no se anuncia sincronización ni se hace red',async()=>{
 const r=await simulate({configured:false});
 assert.equal(r.calls,0);
 assert.equal(r.status.hidden,true);
});
test('si Supabase falla los precios estáticos quedan marcados como referenciales',async()=>{
 const r=await simulate({fail:true});
 assert.equal(r.calls,1);
 assert.equal(r.status.dataset.state,'offline');
 assert.match(r.status.textContent,/referenciales/);
 assert.equal(r.events.length,0);
});
test('catálogo incompleto no desbloquea precios como verificados',async()=>{
 const r=await simulate({rows:[{id:'s01',price_clp:1000}]});
 assert.equal(r.status.dataset.state,'offline');
 assert.equal(r.events.length,0);
});
test('catálogo íntegro informa lectura y emite la actualización',async()=>{
 const rows=all;
 const r=await simulate({rows});
 assert.equal(r.status.dataset.state,'current');
 assert.match(r.status.textContent,/Confirma el valor final/);
 assert.equal(r.events.length,1);
 assert.equal(r.events[0].type,'bn:catalog-updated');
 assert.equal(r.events[0].detail.length,27);
});
test('la portada publica la advertencia únicamente al configurarse el catálogo',()=>{
 assert.match(html,/id="catalog-sync-status"[^>]*role="status"[^>]*hidden/);
});

test('solo servicios activos, incluso ninguno, son una respuesta válida',async()=>{
 for(const rows of [all.slice(1),[]]){
  const r=await simulate({rows});
  assert.equal(r.status.dataset.state,'current');
  assert.equal(r.events.length,1);
  assert.equal(r.events[0].detail.length,rows.length);
 }
});
test('identidad falsa, desconocida, duplicada y campos inválidos no se anuncian como vigentes',async()=>{
 for(const rows of [[{...all[0],name:'Servicio falso'}],[{...all[0],id:'s99'}],[all[0],all[0]],[null],[{...all[0],duration:' '}],[{...all[0],description:'x'.repeat(1201)}],[{...all[0],price_clp:-1}]]){
  const r=await simulate({rows});
  assert.equal(r.status.dataset.state,'offline');
  assert.equal(r.events.length,0);
 }
});
