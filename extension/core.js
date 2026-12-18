
(() => {
const natural=(a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:"base"});
const parts=s=>String(s??"").toLowerCase().match(/[a-z]+|\d+/g)||[];
function matches(r,input){
 return input.toLowerCase().trim().split(/\s+/).filter(Boolean).every(t=>{
  if(/^[a-z]$/.test(t))return parts(r.name).includes(t);
  if(/\d/.test(t)){
   const code=parts(t), label=parts(r.name);
   return label.some((_,i)=>code.every((v,j)=>label[i+j]===v));
  }
  const key=t.replace(/[^a-z0-9]/g,"");
  return !key || [r.name,r.search].some(v=>String(v??"").toLowerCase().replace(/[^a-z0-9]/g,"").includes(key));
 });
}
const listed=(rows,term,order)=>{const out=rows.filter(r=>matches(r,term));return order==="name"?out.sort((a,b)=>natural(a.name,b.name)):out;};
function selectedLevel(where,field){
 if(!field||!/^\w+$/.test(field))return null;
 // Do not interpret disjunctions, negations, or more than one explicit floor as a safe scope.
 if(/\b(?:OR|NOT)\b/i.test(where))return null;
 const re=new RegExp(String.raw`(?:^|[\s(])`+field+String.raw`\s*(?:=\s*('(?:[^']|'')+'|-?\d+)|IN\s*\(\s*('(?:[^']|'')+'|-?\d+)\s*\))(?=\s|\)|$)`,"gi");
 const hits=[...String(where).matchAll(re)].map(m=>m[1]||m[2]);
 const uniq=[...new Set(hits)];
 return uniq.length===1?uniq[0]:null;
}
const quote=s=>"'"+String(s).replace(/'/g,"''")+"'";
const building=(where)=>{for(const f of ["FACILITY_ID","BUILDING_ID"]){const id=selectedLevel(where,f);if(id)return f+" = "+id;}return null;};
async function fetchRooms({layer,lv,view,qualified,name,normalize,fallback,snapshotExtent}){
 const clause=qualified;
 if(clause && !fallback && typeof layer.queryObjectIds==="function"){
  try{
   const q=layer.createQuery();q.where=clause;q.geometry=null;
   const ids=await layer.queryObjectIds(q);
   if(!Array.isArray(ids))throw Error("Room IDs unavailable.");
   const rows=[];
   for(let i=0;i<ids.length;i+=100){
     const b=layer.createQuery();b.where=clause;b.geometry=null;b.objectIds=ids.slice(i,i+100);b.returnGeometry=true;b.outFields=["*"];
     const res=await layer.queryFeatures(b);
     if(res.exceededTransferLimit)throw Error("Room records truncated.");
     rows.push(...res.features);
   }
   const clean=rows.filter(f=>f.geometry).map(normalize);
   return {rows:clean,partial:clean.length!==ids.length,mode:"floor"};
  }catch(e){
   return local(e.message);
  }
 }
 return local();
 async function local(reason){
  if(!snapshotExtent)throw Error("Show the building on the map before using the filter fallback.");
  const source=fallback&&typeof layer.queryFeatures==="function"?layer:lv;
  const q=source.createQuery();
  const pieces=[q.where,layer.definitionExpression,fallback?null:lv.filter?.where,fallback?null:lv.featureEffect?.filter?.where,clause,
    fallback&&name?name+" LIKE "+quote("%"+fallback+"%"):null];
  q.where=pieces.filter(Boolean).map(v=>"("+v+")").join(" AND ")||"1=1";
  q.geometry=fallback?snapshotExtent:(lv.filter?.geometry??snapshotExtent);q.returnGeometry=true;q.outFields=source===lv&&lv.availableFields?.length?lv.availableFields:["*"];
  const result=await source.queryFeatures(q);
  return {rows:result.features.filter(f=>f.geometry).map(normalize),partial:true,mode:"visible",reason};
 }
}
const api={parts,listed,selectedLevel,building,quote,fetchRooms};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else globalThis[Symbol.for("Epic.RoomNavigator.core")]=api;
})();
