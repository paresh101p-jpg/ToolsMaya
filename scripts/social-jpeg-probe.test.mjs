import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { inspectJpeg,verifyApprovedJpeg } from './social-jpeg-probe.mjs';
// Genuine small progressive JPEG generated from deterministic synthetic noise.
// This fixture needs no network, native tools, ffmpeg or ffprobe.
const sample=Buffer.from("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",'base64');
const expected={width:48,height:32,bytes:sample.length,sha256:createHash('sha256').update(sample).digest('hex')};
test('genuine progressive JPEG framing/dimensions and exact digest verified without native tools',()=>{
 assert.deepEqual(inspectJpeg(sample),{format:'jpeg',width:48,height:32,bytes:sample.length});
 assert.equal(verifyApprovedJpeg(sample,expected).height,32);
});
test('truncation, bad SOI/EOI, invalid segment length/marker and trailing data fail closed',()=>{
 const altered=(index,n)=>{const b=Buffer.from(sample);b[index]=n;return b;};
 for(const b of [sample.subarray(0,sample.length-1),sample.subarray(0,80),altered(0,0),altered(1,0xd9),altered(3,0x00),altered(4,0xff),Buffer.concat([sample,Buffer.from([0])]),Buffer.concat([sample,Buffer.from([0xff,0xd9])])])assert.throws(()=>inspectJpeg(b),/JPEG/);
 const early=Buffer.from([0xff,0xd8,0xff,0xd9]);assert.throws(()=>inspectJpeg(early),/JPEG/);
});
test('exact declared JPEG SHA, bytes and dimensions must all agree',()=>{
 for(const x of [{...expected,width:49},{...expected,height:33},{...expected,bytes:sample.length-1},{...expected,sha256:'0'.repeat(64)}])assert.throws(()=>verifyApprovedJpeg(sample,x),/JPEG/);
 const b=Buffer.from(sample);b[b.length-10]^=1;
 assert.throws(()=>verifyApprovedJpeg(b,expected),/SHA/);
});
test('guard runs real public JPEG precheck before existing Meta credential; image path no ffprobe step',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/maya-social-v2-canary.yml',import.meta.url),'utf8');
 const runner=readFileSync(new URL('./social-runner-v2.mjs',import.meta.url),'utf8');
 const [guard,job]=workflow.split('\n  canary:');
 assert.ok(guard.includes('--verify-canary-media'));
 assert.doesNotMatch(guard,/secrets\.META_ACCESS_TOKEN/);
 assert.ok(job.includes('node --test scripts/social-jpeg-probe.test.mjs'));
 assert.doesNotMatch(workflow,/ffprobe -version/);
 assert.ok(runner.includes('verifyApprovedJpeg(b,'));
 assert.ok(runner.indexOf("if(mode==='--verify-canary-media')")<runner.indexOf('const api=createMetaClient'));
});
