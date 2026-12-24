const test=require("node:test");
const assert=require("node:assert/strict");
const layout=require("../text-layout.js");

test("plain paper uses the shared 42px writing baseline",()=>{
  const p=layout.place("plain",123,157,30);
  assert.equal(p.x,123);assert.equal(p.lineHeight,42);
  assert.equal((p.baseline-160)%42,0);
});
test("lined paper snaps text baselines to 42px ruled lines",()=>{
  const p=layout.place("lined",80,178,30);
  assert.equal((p.baseline-160)%42,0);assert.equal(p.lineHeight,42);
});
test("dotted paper uses the same 42px writing row pitch",()=>{
  const p=layout.place("dotted",60,181,30);
  assert.equal((p.baseline-160)%42,0);assert.equal(p.lineHeight,42);
});
test("grid paper snaps baselines to 42px horizontal grid lines",()=>{
  const p=layout.place("grid",90,202,30);
  assert.equal((p.baseline-160)%42,0);assert.equal(p.lineHeight,42);
});
test("plain, lined, dotted and grid keep multiline baselines on the same guide",()=>{
  for(const paper of ["plain","lined","dotted","grid"]){
    const metrics=layout.metrics(paper,30),first=layout.baselineAt(paper,178,30),step=metrics.lineHeight;
    for(let line=0;line<8;line++)assert.equal(Math.abs((first+line*step-metrics.origin)%step),0,paper+" line "+line);
  }
});
test("font sizes preserve a 42px line pitch and clear space below each baseline",()=>{
  for(const paper of ["plain","lined","dotted","grid"])for(const size of [16,18,20,22,24,26]){
    const m=layout.metrics(paper,size),p=layout.place(paper,30,178,size);
    assert.equal(p.lineHeight,42);
    assert.equal((p.baseline-m.origin)%42,0);
    assert.ok(m.baselineOffset>size*.75&&m.baselineOffset<42);
  }
});
test("text caret baseline uses font metrics without extra vertical padding",()=>{
  for(const paper of ["plain","lined","dotted","grid"]){
    const size=22,m=layout.metrics(paper,size),p=layout.place(paper,40,170,size);
    assert.equal(p.y+m.baselineOffset,p.baseline,paper+" caret baseline");
    assert.equal(m.baselineOffset,(42-size)/2+size*.8,paper+" baseline metric");
    assert.equal(p.lineHeight,42);
  }
});
