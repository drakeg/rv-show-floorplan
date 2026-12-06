const {test}=require('node:test'),assert=require('node:assert/strict'),validate=require('./validate.cjs');
const demo=()=>structuredClone(require('../public/data/show.json'));
test('valid demo',()=>assert.equal(validate(demo()),null));
test('duplicate area',()=>{const d=demo();d.halls.push(d.halls[0]);assert.match(validate(d),/duplicate area/)});
test('cyclic hierarchy',()=>{const d=demo();d.halls[0].parent=d.halls[0].id;assert.match(validate(d),/hierarchy/)});
test('out of bounds polygon',()=>{const d=demo();d.halls[0].footprint[0]=[-1,0];assert.match(validate(d),/polygon/)});
test('out of bounds booth',()=>{const d=demo();d.booths[0].x=-1;assert.match(validate(d),/booth/)});
test('unknown assignment',()=>{const d=demo();d.exhibitors[0].booth_id='missing';assert.match(validate(d),/assignment/)});
