const nonempty=v=>typeof v==='string'&&v.trim().length>0;
function validate(d){
 if(!nonempty(d?.event?.name)||!['halls','booths','exhibitors'].every(k=>Array.isArray(d[k])))return 'Event name and area, booth and exhibitor arrays are required';
 const areas=new Map(),booths=new Set();
 for(const h of d.halls){
  if(!nonempty(h?.id)||!nonempty(h.name)||areas.has(h.id)||!Number.isFinite(h.width)||h.width<=0||!Number.isFinite(h.height)||h.height<=0||!nonempty(h.image))return 'Invalid or duplicate area';
  areas.set(h.id,h);
 }
 const inside=(x,y,h)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=h.width&&y<=h.height;
 for(const h of areas.values()){
  const seen=new Set([h.id]);let p=h;
  while(p.parent){if(seen.has(p.parent)||!areas.has(p.parent))return 'Invalid area hierarchy: '+h.id;seen.add(p.parent);p=areas.get(p.parent)}
  for(const k of ['boundary','footprint'])if(h[k]!==undefined){
   const frame=k==='footprint'&&h.parent?areas.get(h.parent):h;
   if(!Array.isArray(h[k])||h[k].length<3||h[k].some(pt=>!Array.isArray(pt)||pt.length!==2||!inside(...pt,frame)))return 'Invalid polygon: '+h.id;
  }
 }
 for(const b of d.booths){if(!nonempty(b?.id)||booths.has(b.id)||!areas.has(b.hall)||!inside(b.x,b.y,areas.get(b.hall)))return 'Invalid or duplicate booth: '+(b?.id||'');booths.add(b.id)}
 for(const e of d.exhibitors){if(!nonempty(e?.name)||typeof e.booth_id!=='string'||(e.booth_id&&!booths.has(e.booth_id)))return 'Invalid exhibitor or booth assignment: '+(e?.name||'')}
 return null;
}
module.exports=validate;
