const test=require("node:test");
const assert=require("node:assert/strict");
const layout=require("../text-layout.js");

test("plain paper keeps free cursor placement and natural spacing",()=>{
  const p=layout.place("plain",123,157,20);
  assert.equal(p.x,123);assert.equal(p.y,157);assert.equal(p.lineHeight,30);
});
test("lined paper snaps first baseline to 40px ruled lines",()=>{
  const p=layout.place("lined",80,51,20);
  assert.equal(p.baseline%40,0);assert.equal(p.lineHeight,40);
});
test("dotted paper uses 20px rows anchored at the dot origin",()=>{
  const p=layout.place("dotted",60,49,18);
  assert.equal((p.baseline-10)%20,0);assert.equal(p.lineHeight,20);
});
test("grid paper snaps baselines to 24px horizontal grid lines",()=>{
  const p=layout.place("grid",90,65,18);
  assert.equal(p.baseline%24,0);assert.equal(p.lineHeight,24);
});
test("multiline baselines remain on guides for every paper style",()=>{
  for(const paper of ["lined","dotted","grid"]){
    const metrics=layout.metrics(paper,20),first=layout.baselineAt(paper,73,20),step=metrics.lineHeight;
    for(let line=0;line<8;line++)assert.equal((first+line*step-metrics.origin)%step,0,paper+" line "+line);
  }
});
test("larger font sizes preserve guide-aligned baselines",()=>{
  for(const paper of ["lined","dotted","grid"])for(const size of [12,20,32,48]){
    const m=layout.metrics(paper,size),p=layout.place(paper,30,113,size);
    assert.ok(Math.abs((p.baseline-m.origin)/m.step-Math.round((p.baseline-m.origin)/m.step))<1e-9);
  }
});

test("text caret baseline uses font metrics without extra vertical padding",()=>{
  for(const paper of ["lined","dotted","grid"]){
    const size=20,m=layout.metrics(paper,size),p=layout.place(paper,40,170,size);
    assert.equal(p.y+m.baselineOffset,p.baseline,paper+" caret baseline");
    assert.equal(m.baselineOffset,(m.step-size)/2+size*.8,paper+" baseline has no padding drift");
    assert.equal(p.lineHeight,m.step);
  }
});
