/* Opens every session of the course step by step, at phone and desktop
   width, and reports errors, horizontal scrolling, broken text and
   automatic accessibility problems (axe, WCAG 2.2 AA).
   It doesn't answer the questions: the browser tests do.
   Usage: node tests/all-sessions.mjs   (with the server running; SITE changes the address) */
import { chromium } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FAKE_TTS } from './e2e/helpers.js';
const AXE=readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8'); const D=fileURLToPath(new URL('../data/lessons/', import.meta.url));
const B=(process.env.SITE||'http://127.0.0.1:4173/english-fluency-lab/')+'index.html';
const q=[]; const walk=(d)=>{for(const e of readdirSync(d,{withFileTypes:true})){if(e.isDirectory())walk(d+e.name+'/');else if(e.name.endsWith('.json')){const L=JSON.parse(readFileSync(d+e.name));if(L.steps)q.push(L);}}}; walk(D);
q.sort((a,b)=>a.id<b.id?-1:1); const total=q.length; const br=await chromium.launch({executablePath:process.env.PW_CHROMIUM_PATH||undefined});
const bad=[]; const viol={}; let steps=0,ok=0; const lv={};
const probe=()=>{const a=document.querySelector('#efl-app');const t=a.innerText;return{o:document.documentElement.scrollWidth-document.documentElement.clientWidth,junk:(t.match(/\bundefined\b|\[object|\bNaN\b/g)||[]).join()}};
async function w(){const c=await br.newContext({viewport:{width:360,height:780}});const p=await c.newPage();p.setDefaultTimeout(12000);await p.addInitScript(FAKE_TTS);let cur='';
 p.on('pageerror',e=>bad.push(cur+' ERR '+e.message));p.on('console',m=>{if(m.type()==='error')bad.push(cur+' CON '+m.text().slice(0,120))});p.on('response',r=>{if(r.status()>=400)bad.push(cur+' '+r.status()+' '+r.url())});
 await p.goto(B);await p.waitForFunction(()=>window.__efl);
 for(let L;(L=q.shift());){cur=L.id;try{
  await p.evaluate(([id,st])=>{const at=new Date().toISOString();window.__efl.store.update(s=>{s.lessons[id]={status:'in_progress',startedAt:at,activities:Object.fromEntries(st.map(x=>[x,{attempts:1,best:1,ratio:1,score:1,max:1,source:'auto',lastAt:at}]))}});window.__efl.store.save&&window.__efl.store.save()},[L.id,L.steps.map(s=>s.id)]);
  await p.goto(B+'?view=lesson&id='+L.id);await p.waitForSelector('[data-testid="step-position"]');
  while(await p.locator('[data-testid="prev-step"]').count())await p.locator('[data-testid="prev-step"]').click();
  let n=0;for(;;){n++;steps++;await p.setViewportSize({width:360,height:780});const m=await p.evaluate(probe);await p.setViewportSize({width:1280,height:900});const d=await p.evaluate(probe);
   if(m.o>0||d.o>0||m.junk)bad.push(`${L.id} step ${n} overflow ${m.o}/${d.o} ${m.junk}`);
   if(!await p.evaluate(()=>!!window.axe))await p.evaluate(AXE);
   const v=await p.evaluate(async()=>(await axe.run('#efl-app',{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa'],resultTypes:['violations']})).violations.map(x=>x.id+' '+x.nodes[0].target));for(const x of v)(viol[x]??=[]).push(L.id+'#'+n);
   if(n>=L.steps.length)break;await p.locator('[data-testid="next-step"]').click();await p.waitForFunction(k=>document.querySelector('[data-testid="step-position"]').textContent.includes(String(k)),n+1);}
  ok++;lv[L.level]=(lv[L.level]||0)+1;
 }catch(e){bad.push(L.id+' FAIL '+e.message.split('\n')[0])}}
 await c.close();}
await Promise.all(Array.from({length:7},w));console.log({total,ok,steps,lv});console.log('problems',bad.length,bad.slice(0,15));console.log('axe',Object.entries(viol).map(([k,v])=>k+' ×'+v.length+' '+v[0]).slice(0,15));await br.close();process.exit(bad.length||Object.keys(viol).length||ok!==total?1:0);
