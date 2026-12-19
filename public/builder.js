/* Visual editor for the existing event dataset. No external dependencies. */
window.FloorplanBuilder = (() => {
  const el = id => document.getElementById(id);
  let draft, areaId, boothId, exhibitorIndex = -1, changed;
  let undo=[], redo=[], last, zoom=1;
  function historyButtons(){el('builder-undo').disabled=!undo.length;el('builder-redo').disabled=!redo.length;}
  function restore(from,to){if(!from.length)return;to.push(structuredClone(draft));draft=from.pop();last=structuredClone(draft);if(!area())areaId=draft.halls[0]?.id;if(!booth()||booth().hall!==areaId)boothId=null;exhibitorIndex=-1;el('data').value=JSON.stringify(draft,null,2);changed?.();render();historyButtons();}
  const svgNS = 'http://www.w3.org/2000/svg';
  const area = () => draft.halls.find(h => h.id === areaId);
  const booth = () => draft.booths.find(b => b.id === boothId);
  const options = (node, entries, value) => {
    node.replaceChildren(...entries.map(([id, name]) => new Option(name, id)));
    node.value = value ?? '';
  };
  const field = (id, value) => { el(id).value = value ?? ''; };
  const svg = (tag, attrs, text) => {
    const node = document.createElementNS(svgNS, tag);
    Object.entries(attrs).forEach(([k,v]) => node.setAttribute(k,v));
    if(text !== undefined) node.textContent = text;
    return node;
  };
  function sync() { undo.push(last);if(undo.length>50)undo.shift();redo=[];last=structuredClone(draft);historyButtons();el('data').value = JSON.stringify(draft,null,2); changed?.(); }
  function renderMap() {
    const canvas = el('builder-map'), h = area();
    canvas.replaceChildren();
    if(!h) { canvas.setAttribute('viewBox','0 0 800 500'); return; }
    canvas.setAttribute('viewBox',`${(h.width-h.width/zoom)/2} ${(h.height-h.height/zoom)/2} ${h.width/zoom} ${h.height/zoom}`);
    canvas.append(svg('rect',{width:h.width,height:h.height,fill:'#f1f3f2'}));
    // Only ordinary HTTP(S) and relative image references are allowed in the preview.
    try { const url = new URL(h.image,location.href); if(['http:','https:'].includes(url.protocol)) canvas.append(svg('image',{href:url.href,width:h.width,height:h.height,preserveAspectRatio:'none','pointer-events':'none'})); } catch {}
    if(h.boundary) canvas.append(svg('polygon',{points:h.boundary.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#466577','stroke-width':2,'pointer-events':'none'}));
    for(const child of draft.halls.filter(a=>a.parent===h.id&&a.footprint)) canvas.append(svg('polygon',{points:child.footprint.map(p=>p.join(',')).join(' '),fill:'#155b5322',stroke:'#155b53','stroke-width':2,'pointer-events':'none'}));
    const radius = Math.max(h.width,h.height)/65;
    for(const b of draft.booths.filter(b=>b.hall===h.id)){
      const g=svg('g',{'data-booth':b.id,role:'button',tabindex:0,'aria-label':'Select booth '+b.id});
      g.append(svg('circle',{cx:b.x,cy:b.y,r:radius,fill:b.id===boothId?'#a65c12':'#155b53',stroke:'white','stroke-width':2}));
      g.append(svg('text',{x:b.x,y:b.y-radius-3,'text-anchor':'middle','font-size':radius*1.2,fill:'#152d2a',stroke:'white','stroke-width':3,'paint-order':'stroke'},b.id));
      g.addEventListener('click',e=>{e.stopPropagation();boothId=b.id;render();});
      g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();boothId=b.id;render();}});
      canvas.append(g);
    }
  }
  function render(){
    field('event-name',draft.event.name);
    field('event-label',draft.event.label);
    options(el('builder-area'),draft.halls.map(h=>[h.id,h.name]),areaId);
    const h=area();
    field('area-id',h?.id);field('area-name',h?.name);field('area-width',h?.width??800);field('area-height',h?.height??500);field('area-image',h?.image??'/maps/blank.svg');
    options(el('area-kind'),[['indoor','Indoor'],['outdoor','Outdoor']],h?.kind??'indoor');
    options(el('area-parent'),[['','No parent'],...draft.halls.filter(a=>a.id!==areaId).map(a=>[a.id,a.name])],h?.parent??'');
    options(el('builder-booth'),[['','New booth'],...draft.booths.filter(b=>b.hall===areaId).map(b=>[b.id,b.id])],boothId??'');
    const b=booth();field('booth-id',b?.id);field('booth-x',b?.x);field('booth-y',b?.y);
    options(el('builder-exhibitor'),[['-1','New exhibitor'],...draft.exhibitors.map((e,i)=>[String(i),e.name])],String(exhibitorIndex));
    const e=draft.exhibitors[exhibitorIndex];field('exhibitor-name',e?.name);field('exhibitor-dealer',e?.dealer);field('exhibitor-category',e?.category);
    options(el('exhibitor-booth'),[['','Location pending'],...draft.booths.map(b=>[b.id,b.id])],e?.booth_id??'');
    el('remove-area').disabled=!h;el('remove-booth').disabled=!b;el('remove-exhibitor').disabled=!e;
    renderMap();
  }
  function load(data,onChange){draft=structuredClone(data);changed=onChange;areaId=draft.halls[0]?.id;boothId=null;exhibitorIndex=-1;undo=[];redo=[];last=structuredClone(draft);zoom=1;historyButtons();render();}
  function action(id,fn){el(id).addEventListener('click',()=>{try{fn();el('builder-status').textContent='';}catch(err){el('builder-status').textContent=err.message;}});}
  const required = (id,label) => {const v=el(id).value.trim();if(!v)throw Error(label+' is required');return v;};
  function number(id){const v=el(id).value;if(v.trim()===''||!Number.isFinite(Number(v)))throw Error('Enter valid coordinates and dimensions');return Number(v);}
  function init(){
    action('builder-undo',()=>restore(undo,redo));
    action('builder-redo',()=>restore(redo,undo));
    action('builder-zoom-in',()=>{zoom=Math.min(4,zoom*1.25);renderMap();});
    action('builder-zoom-out',()=>{zoom=Math.max(1,zoom/1.25);renderMap();});
    action('builder-zoom-reset',()=>{zoom=1;renderMap();});
    el('builder-area').onchange=()=>{areaId=el('builder-area').value;boothId=null;zoom=1;render();};
    el('builder-booth').onchange=()=>{boothId=el('builder-booth').value||null;render();};
    el('builder-exhibitor').onchange=()=>{exhibitorIndex=Number(el('builder-exhibitor').value);render();};
    action('apply-event',()=>{draft.event.name=required('event-name','Event name');draft.event.label=el('event-label').value;sync();});
    action('new-area',()=>{areaId=null;boothId=null;render();});
    action('apply-area',()=>{
      const h=area(),id=required('area-id','Area ID'),name=required('area-name','Area name'),width=number('area-width'),height=number('area-height'),image=required('area-image','Map image'),parent=el('area-parent').value;
      if(width<=0||height<=0)throw Error('Dimensions must be positive');
      if(h&&id!==h.id)throw Error('Existing area IDs cannot be renamed');
      if(!h&&draft.halls.some(a=>a.id===id))throw Error('Area ID already exists');
      let ancestor=parent;while(ancestor){if(ancestor===id)throw Error('Area hierarchy cannot contain a cycle');ancestor=draft.halls.find(a=>a.id===ancestor)?.parent;}
      const updated={...h,id,name,width,height,image,kind:el('area-kind').value};
      if(parent)updated.parent=parent;else delete updated.parent;
      if(h&&h.parent!==updated.parent)delete updated.footprint;
      if(h)draft.halls[draft.halls.indexOf(h)]=updated;else draft.halls.push(updated);
      areaId=id;sync();render();
    });
    action('remove-area',()=>{if(draft.booths.some(b=>b.hall===areaId)||draft.halls.some(h=>h.parent===areaId))throw Error('Remove or move booths and child areas first');draft.halls=draft.halls.filter(h=>h.id!==areaId);areaId=draft.halls[0]?.id;boothId=null;sync();render();});
    action('apply-booth',()=>{
      const h=area(),b=booth(),id=required('booth-id','Booth ID'),x=number('booth-x'),y=number('booth-y');
      if(!h)throw Error('Select or create an area first');
      if(x<0||y<0||x>h.width||y>h.height)throw Error('Booth must be within the area');
      if(b&&id!==b.id)throw Error('Existing booth IDs cannot be renamed');
      if(!b&&draft.booths.some(b=>b.id===id))throw Error('Booth ID already exists');
      const updated={...b,id,hall:h.id,x,y};
      if(b)draft.booths[draft.booths.indexOf(b)]=updated;else draft.booths.push(updated);
      boothId=id;sync();render();
    });
    action('remove-booth',()=>{if(draft.exhibitors.some(e=>e.booth_id===boothId))throw Error('Unassign exhibitors before deleting this booth');draft.booths=draft.booths.filter(b=>b.id!==boothId);boothId=null;sync();render();});
    action('apply-exhibitor',()=>{const e={...draft.exhibitors[exhibitorIndex],name:required('exhibitor-name','Exhibitor name'),dealer:el('exhibitor-dealer').value,category:el('exhibitor-category').value,booth_id:el('exhibitor-booth').value};if(exhibitorIndex<0){draft.exhibitors.push(e);exhibitorIndex=draft.exhibitors.length-1;}else draft.exhibitors[exhibitorIndex]=e;sync();render();});
    action('remove-exhibitor',()=>{if(exhibitorIndex>=0)draft.exhibitors.splice(exhibitorIndex,1);exhibitorIndex=-1;sync();render();});
    el('builder-map').addEventListener('click',e=>{const h=area();if(!h)return;const canvas=el('builder-map'),matrix=canvas.getScreenCTM();if(!matrix)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());field('booth-x',Math.round(Math.max(0,Math.min(h.width,p.x))));field('booth-y',Math.round(Math.max(0,Math.min(h.height,p.y))));el('builder-status').textContent='Position selected. Apply booth to update the draft.';});
  }
  return {init,load};
})();
