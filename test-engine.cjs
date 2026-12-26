const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(__dirname+'/index.html','utf8'),ctx=vm.createContext({});
vm.runInContext(h.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]+'\nthis.api={fixedMargins,arrange,summarize,simulate,experiment,rng,T95};',ctx);
const {fixedMargins,arrange,summarize,simulate,experiment,rng,T95}=ctx.api;
const approx=(a,b,tol=1e-10)=>assert(Math.abs(a-b)<tol,'expected '+a+' ≈ '+b);
const ref=JSON.parse(fs.readFileSync(__dirname+'/docs/reference-case.json','utf8'));
let s=summarize(ref.a,ref.b);approx(s.delta,ref.delta);approx(s.correlation,ref.correlation);for(let i=0;i<2;i++){approx(s.paired[i],ref.paired[i]);approx(s.unpaired[i],ref.unpaired[i]);}
let count=0;
for(let n of [8,12,24,48])for(let seed of [1,1391,1234567,4294967295]){
 let [a,b]=fixedMargins(n,seed),base=summarize(a,b),last=summarize(a,arrange(b,'reversed',seed));
 approx(base.delta,.45);approx(base.va,1);approx(base.vb,1);approx(base.unpairedSE,Math.sqrt(2/n));
 assert(base.correlation>0);assert(last.correlation<0);assert(base.pairedSE<last.pairedSE);
 for(let m of ['aligned','mixed','reversed']){
  let b2=arrange(b,m,seed),v=summarize(a,b2);
  assert.deepEqual([...b2].sort((a,b)=>a-b),[...b]);approx(v.delta,base.delta);
  approx(v.unpaired[0],base.unpaired[0]);approx(v.unpaired[1],base.unpaired[1]);approx(v.vd,v.va+v.vb-2*v.cov);assert(v.correlation<=base.correlation+1e-10&&v.correlation>=last.correlation-1e-10);
  assert(v.paired[0]<=v.delta&&v.paired[1]>=v.delta);count++;
 }
}
for(let n of [8,12,24,48]){
 for(let rho of [-.8,0,.8]){
  const r=simulate(n,rho,4000,9012);
  assert(r.pairedCoverage>.92&&r.pairedCoverage<.98);
  if(rho<0)assert(r.unpairedCoverage<.93&&r.pairedWidth>r.unpairedWidth);
  if(rho>0)assert(r.unpairedCoverage>.98&&r.pairedWidth<r.unpairedWidth);
  assert.deepEqual(JSON.parse(JSON.stringify(simulate(n,rho,100,777))),JSON.parse(JSON.stringify(simulate(n,rho,100,777))));
 }
}
assert.throws(()=>fixedMargins(7,1));assert.throws(()=>summarize(Array(8).fill(1),[]));assert.throws(()=>experiment(8,1,rng(1)));assert.throws(()=>simulate(8,0,0,1));assert.throws(()=>arrange([1,2],"?",1));
let z=summarize(Array(8).fill(2),Array(8).fill(3));assert.equal(z.correlation,null);assert.equal(z.pairedSE,0);assert.equal(z.paired[0],1);
console.log('PASS: SciPy reference fixture; '+count+' fixed-margin cases; 12 × 4,000 repeated trials; deterministic seed and invalid-input checks.');
