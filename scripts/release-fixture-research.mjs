// Synthetic data ONLY for unit tests; never a real research report.
import {weights} from './opportunity-score.mjs';
export function fixtureSelection(slug='double',keyword='double'){
  const candidates=[slug,'new-candidate-2','new-candidate-3','upgrade-candidate-1','upgrade-candidate-2','repair-candidate-3'].map((s,i)=>({
    slug:s,mode:i<3?'new':i<5?'upgrade':'repair',keyword:i===0?keyword:s,problem:'Fixture problem',change:'Fixture change',benefit:'Fixture benefit',acceptance:'Fixture expected result',
    scores:Object.fromEntries(Object.entries(weights).map(([k,v])=>[k,i===0?v:0])),
    evidence:Object.keys(weights).map((kind,j)=>({kind,url:'https://example.com/research/'+j,checkedAt:'2026-01-01',observed:'Synthetic test evidence'}))
  }));
  return {chosenSlug:slug,approvedAt:'2026-01-01',approval:'approved',candidates};
}
export const fixtureReview={userProblem:'Fixture problem',originalValue:'Fixture original value',limitations:'Fixture limitation',intentDifference:'Fixture intent',testEvidence:'Fixture browser test',verifiedClaims:[{claim:'Fixture input',evidence:'Fixture test one'},{claim:'Fixture output',evidence:'Fixture test two'}]};
export const fixtureLanding={title:'Doubling calculator',description:'A distinct calculator overview.',tagline:'Find twice a number',intro:['This synthetic calculator accepts a numeric value and doubles it.'],features:[['Input','Accept a number'],['Reset','Clear the output']],steps:[['Enter','Fill input'],['Calculate','Press Double']],limitations:'Synthetic test fixture only.'};
