import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { probeReel } from './social-runner-v2.mjs';
test('real ffprobe parses synthetic mute 9:16 MP4, fails malformed bytes and no audio generation',()=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'social-reel-fixture-'));
 try{
 const f=path.join(d,'synthetic.mp4');
 const x=spawnSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=black:s=540x960:r=24','-t','3.5','-c:v','libx264','-pix_fmt','yuv420p','-an','-y',f],{timeout:30000});
 assert.equal(x.status,0,String(x.stderr));const meta=probeReel(fs.readFileSync(f));assert.equal(meta.width,540);assert.equal(meta.height,960);assert.equal(meta.fps,24);assert.ok(meta.duration>=3);
 assert.throws(()=>probeReel(Buffer.from('invalid')));
 }finally{fs.rmSync(d,{recursive:true,force:true});}
});
