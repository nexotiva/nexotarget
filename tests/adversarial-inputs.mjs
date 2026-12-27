// Reproducible, bounded synthetic mutation generator. No dependencies, clock,
// network, secrets or external state. Log the seed and case on assertion failure.
export const mutationSeeds = [0x4e585431, 0xdec02605];
export function seeded(seed) {
  let state=seed>>>0;
  if(state===0)throw new Error('Nonzero seed required');
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state>>>0;
  };
}
export const boundedInt=(next,limit)=>next()%limit;
export function asciiId(next,prefix='case-'){
  return prefix+next().toString(16).padStart(8,'0');
}
export function hexDigest(next){
  return Array.from({length:8},()=>next().toString(16).padStart(8,'0')).join('');
}
export function illegalId(next){
  const invalid=[' ','/','\\','\u0000','\n','\r','\u001b','\u202e','\u2603','\ud800'];
  return asciiId(next)+invalid[boundedInt(next,invalid.length)]+asciiId(next);
}
export function generatedCases(count,mutations,run){
  for(const seed of mutationSeeds){
    const next=seeded(seed);
    for(let i=0;i<count;i++){
      const label='seed='+seed.toString(16)+' case='+i+' mutation='+(i%mutations.length);
      run(mutations[i%mutations.length],next,label);
    }
  }
}
