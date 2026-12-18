
(async()=>{
 const symbol=Symbol.for("Epic.RoomNavigator.core"), api=globalThis[symbol];delete globalThis[symbol];
 const hostId="epic-room-navigator";
 const version="0.1.1";
 const old=document.getElementById(hostId);if(old){const same=old.dataset.rnVersion===version;old.dispatchEvent(new Event("close-navigator"));if(same)return;}

 const host=document.createElement("div");host.id=hostId;host.dataset.rnVersion=version;
 Object.assign(host.style,{position:"fixed",left:"20px",bottom:"24px",zIndex:"2147483647"});
 const shadow=host.attachShadow({mode:"open"});
 shadow.innerHTML=`<style>
 *{box-sizing:border-box} #panel{width:340px;height:440px;min-width:270px;min-height:310px;max-width:95vw;max-height:94vh;overflow:auto;background:#fff;color:#182533;box-shadow:0 6px 26px #0005;border:1px solid #7e8ba0;border-radius:10px;padding:12px;font:14px system-ui;display:flex;flex-direction:column;gap:8px}
 header{cursor:move;touch-action:none;display:flex;align-items:center;justify-content:space-between;font-weight:650}
 input,select,button{font:inherit;color:inherit;background:white;border:1px solid #8b98aa;border-radius:5px;padding:4px 6px} input{min-width:0}
 button{cursor:pointer;background:#f3f7fc} button:disabled{opacity:.55;cursor:default}
 #rows{flex:1;min-height:70px;width:100%}
 .group{display:flex;gap:6px;align-items:center;flex-wrap:wrap} .group input{width:112px} .group label{font-size:12px}
 #status{min-height:18px;font-size:12px}
 .corner{position:absolute;width:16px;height:16px;z-index:1;touch-action:none;user-select:none}
 .corner::after{content:"";position:absolute;inset:2px;border:0 solid #7b8ca2;border-radius:3px}
 .nw{left:0;top:0;cursor:nwse-resize}.nw::after{border-top-width:2px;border-left-width:2px}
 .ne{right:0;top:0;cursor:nesw-resize}.ne::after{border-top-width:2px;border-right-width:2px}
 .sw{left:0;bottom:0;cursor:nesw-resize}.sw::after{border-bottom-width:2px;border-left-width:2px}
 .se{right:0;bottom:0;cursor:nwse-resize}.se::after{border-bottom-width:2px;border-right-width:2px}
 </style><section id="panel" aria-label="Room Navigator">
 <header>Room Navigator <button id="close" aria-label="Close Room Navigator">×</button></header>
 <input id="term" type="search" aria-label="Search rooms" placeholder="Room code or description">
 <div class="group"><label for="sort">Order</label><select id="sort"><option value="original">Original order</option><option selected value="name">By room name</option></select><button id="refresh">Refresh floor</button></div>
 <div id="status" role="status">Connecting to the map…</div>
 <select id="rows" size="9" aria-label="Matching rooms"></select>
 <div class="group"><button id="prev">Previous</button><button id="next">Next</button></div>
 <form id="fallback" class="group"><label for="value">Fallback filter</label><input id="value" maxlength="32" placeholder="e.g. 2 or 00"><button>Apply</button><button id="auto" type="button">Auto</button></form>
 </section>
 <span class="corner nw" data-corner="nw" aria-hidden="true"></span>
 <span class="corner ne" data-corner="ne" aria-hidden="true"></span>
 <span class="corner sw" data-corner="sw" aria-hidden="true"></span>
 <span class="corner se" data-corner="se" aria-hidden="true"></span>`;
 document.body.append(host);
 let stopResize=()=>{};
 for(const handle of shadow.querySelectorAll(".corner")){
  handle.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();stopResize();
   const b=host.getBoundingClientRect(), sx=e.clientX, sy=e.clientY;
   const side=handle.dataset.corner, west=side.includes("w"), north=side.includes("n");
   const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
   const minW=Math.min(270,innerWidth*.95), minH=Math.min(310,innerHeight*.94);
   const maxW=Math.max(minW,Math.min(innerWidth*.95,west?b.right:innerWidth-b.left));
   const maxH=Math.max(minH,Math.min(innerHeight*.94,north?b.bottom:innerHeight-b.top));
   const move=ev=>{
    if(ev.pointerId!==e.pointerId)return;
    const w=clamp(b.width+(ev.clientX-sx)*(west?-1:1),minW,maxW);
    const h=clamp(b.height+(ev.clientY-sy)*(north?-1:1),minH,maxH);
    host.style.bottom="auto";host.style.left=Math.max(0,west?b.right-w:b.left)+"px";
    host.style.top=Math.max(0,north?b.bottom-h:b.top)+"px";
    const panel=shadow.getElementById("panel");panel.style.width=w+"px";panel.style.height=h+"px";
   };
   const end=ev=>{if(ev.pointerId===e.pointerId)stopResize();};
   stopResize=()=>{window.removeEventListener("pointermove",move,true);window.removeEventListener("pointerup",end,true);window.removeEventListener("pointercancel",end,true);window.removeEventListener("blur",stopResize);stopResize=()=>{};};
   window.addEventListener("pointermove",move,true);window.addEventListener("pointerup",end,true);window.addEventListener("pointercancel",end,true);window.addEventListener("blur",stopResize);
  };
 }
 const $=id=>shadow.getElementById(id);
 const header=shadow.querySelector("header");
 header.onpointerdown=e=>{
  if(e.target.tagName==="BUTTON"||e.button!==0)return;
  const b=host.getBoundingClientRect(),dx=e.clientX-b.left,dy=e.clientY-b.top;
  header.setPointerCapture(e.pointerId);
  header.onpointermove=ev=>{
   host.style.bottom="auto";
   host.style.left=Math.max(0,Math.min(innerWidth-100,ev.clientX-dx))+"px";
   host.style.top=Math.max(0,Math.min(innerHeight-44,ev.clientY-dy))+"px";
  };
  header.onlostpointercapture=()=>header.onpointermove=null;
 };
 let timer,closed=false,epoch=0,rows=[],matches=[],partial=true,active=-1,view,layer,lv,name,snapshotExtent,fallback="",last="",note="",pending=false;
 const say=s=>$("status").textContent=s;
 const close=()=>{closed=true;++epoch;clearInterval(timer);stopResize();host.remove();};
 $("close").onclick=close;host.addEventListener("close-navigator",close);
 function render(){
  matches=api.listed(rows,$("term").value,$("sort").value);
  active=-1;$("rows").replaceChildren();
  for(const r of matches){const o=document.createElement("option");o.textContent=r.name;$("rows").append(o);}
  $("rows").selectedIndex=-1;$("prev").disabled=$("next").disabled=!matches.length;
  say(note||matches.length+" of "+rows.length+" rooms"+(partial?" · partial view":" · entire detected floor"));
 }
 async function go(i){
  const r=matches[i];if(!r||pending)return;
  active=i;$("rows").selectedIndex=i;
  try{const g=r.geometry;await view.goTo(g.extent?.clone().expand(3)||g);}
  catch(e){if(e.name!=="AbortError")say("Could not jump to that room.");}
 }
 function where(){return [layer.definitionExpression,lv.filter?.where,lv.featureEffect?.filter?.where].filter(Boolean).join(" AND ");}
 function ids(){const f=view.floors;return typeof f==="string"?[f]:Array.from(f??[]).filter(x=>typeof x==="string"||typeof x==="number");}
 function key(){return JSON.stringify([where(),ids()]);}
 function floorClause(){
  const cols=layer.fields||[];
  const field=layer.floorInfo?.floorField??cols.find(f=>/^level_id$/i.test(f.name))?.name;
  if(!field||!/^\w+$/.test(field))return null;
  const raw=where(), levels=ids();
  const scoped=api.selectedLevel(raw,field);
  if(levels.length===1){const selected=api.quote(levels[0]);if(scoped&&scoped!==selected&&scoped!==String(levels[0]))return null;return field+" = "+(scoped??selected);}
  return levels.length===0&&scoped?field+" = "+scoped:null;
 }
 function normalized(f){
  return {name:String(f.attributes?.[name]||"(unnamed room)"),geometry:f.geometry,
   search:Object.entries(f.attributes||{}).map(([k,v])=>{
    const field=layer.fields.find(c=>c.name===k), label=field?.domain?.codedValues?.find(x=>String(x.code)===String(v))?.name;
    return [v,label].filter(x=>x!==null&&x!==undefined).join(" ");
   }).join(" ")};
 }
 async function load({capture=false}={}){
  if(!lv||closed)return;
  const seq=++epoch;last=key();pending=false;
  if(capture||!snapshotExtent)snapshotExtent=view.extent?.clone();
  const clause=fallback?null:floorClause(), building=clause&&api.building(where());
  if(!clause&&!fallback){rows=[];note="Floor not detected. Enter a fallback filter (for example, 2).";render();return;}
  pending=true;rows=[];note="Loading rooms…";render();
  try{
   const result=await api.fetchRooms({layer,lv,view,qualified:clause?[clause,building,layer.definitionExpression].filter(Boolean).map(x=>"("+x+")").join(" AND "):null,name,normalize:normalized,fallback,snapshotExtent});
   if(seq!==epoch||closed)return;
   rows=result.rows;partial=result.partial;note=null;
   if(!rows.length)note=partial?"No rooms found in this area. Zoom out and refresh, or clear the fallback.":"No rooms found for this floor.";
  }catch(e){if(seq!==epoch||closed)return;rows=[];note="Could not load rooms. Check the selected floor and try Refresh floor.";}
  finally{if(seq===epoch&&!closed){pending=false;render();}}
 }
 $("term").oninput=render;$("sort").onchange=render;
 $("term").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();go(0);}};
 $("rows").onclick=() =>go($("rows").selectedIndex);
 $("rows").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();go($("rows").selectedIndex);}};
 $("prev").onclick=()=>go(active<0?matches.length-1:active-1);$("next").onclick=()=>go(active+1);
 $("refresh").onclick=()=>load({capture:true});
 $("fallback").onsubmit=e=>{e.preventDefault();const input=$("value").value.trim();if(input&&!/^[A-Za-z0-9 -]{1,32}$/.test(input)){say("Use only letters, numbers, spaces or hyphens in the fallback.");return;}fallback=input;load({capture:true});};
 $("auto").onclick=()=>{fallback="";$("value").value="";load({capture:true});};
 try{
  if(typeof globalThis.require!=="function")throw Error("Not an ArcGIS map.");
  const mod=await new Promise((res,rej)=>{
   try{const sync=globalThis.require("esri/views/MapView");if(sync?.views){res(sync);return;}}catch{}
   const t=setTimeout(()=>rej(Error("No ArcGIS map view was found.")),4500);
   try{globalThis.require(["esri/views/MapView"],x=>{clearTimeout(t);res(x);},e=>{clearTimeout(t);rej(e);});}catch(e){clearTimeout(t);rej(e);}
  });
  if(closed)return;
  view=mod?.views?.getItemAt(0);if(!view?.map)throw Error("Open the ArcGIS map first.");
  layer=view.map.allLayers.find(x=>x.title==="Units");if(!layer)throw Error("No Units layer was found in this map.");
  lv=await view.whenLayerView(layer);
  name=layer.fields.find(f=>f.name.toLowerCase()==="name")?.name;
  if(!name)throw Error("This Units layer does not have a Name field.");
  if(closed)return;
  timer=setInterval(()=>{if(key()!==last){if(fallback&&floorClause()){fallback="";$("value").value="";}load();}},500);
  await load({capture:true});
 }catch(e){if(!closed)say(e.message||"No compatible ArcGIS map was found.");}
})()
