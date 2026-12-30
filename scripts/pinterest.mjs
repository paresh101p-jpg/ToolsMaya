import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';

const token = process.env.PINTEREST_ACCESS_TOKEN;
const file = 'social_queue.json';
const data = JSON.parse(fs.readFileSync(file));
const save = () => fs.writeFileSync(file, JSON.stringify(data, null, 2));

async function api(path, payload) {
  const res = await fetch('https://api.pinterest.com/v5' + path, {
    method: payload ? 'POST' : 'GET',
    headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
    body: JSON.stringify(payload), signal: AbortSignal.timeout(45000), redirect:'error'
  });
  if (!res.ok) throw Object.assign(new Error('Pinterest ' + path.split('?')[0] + ' HTTP ' + res.status), {status:res.status});
  return res.json();
}

async function boardId() {
  let bookmark;
  do {
    const page = await api('/boards?page_size=100' + (bookmark ? '&bookmark=' + encodeURIComponent(bookmark) : ''));
    const board = page.items.find(b => b.name === 'ToolsMaya' && b.privacy === 'PUBLIC' && !b.is_collaborative);
    if (board) return board.id;
    bookmark = page.bookmark;
  } while (bookmark);
  return (await api('/boards', {name:'ToolsMaya', privacy:'PUBLIC'})).id;
}

async function media(post) {
  const url = new URL(post.url);
  if (url.protocol !== 'https:' || url.hostname !== 'files.catbox.moe') throw Error('Unexpected media host');
  const res = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(90000)});
  if (!res.ok) throw Error('Media HTTP ' + res.status);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (post.type === 'image') {
    const mime = bytes[0] === 0x89 ? 'image/png' : bytes[0] === 255 ? 'image/jpeg' : '';
    if (!mime) throw Error('Expected PNG or JPEG');
    return {source_type:'image_base64', content_type:mime, data:bytes.toString('base64')};
  }
  const tmp = fs.mkdtempSync('/tmp/pin-');
  let cover;
  try {
    fs.writeFileSync(tmp+'/video.mp4', bytes);
    cover = execFileSync('ffmpeg',['-v','error','-protocol_whitelist','file','-i',tmp+'/video.mp4','-frames:v','1','-vf','scale=720:-2','-f','image2pipe','-vcodec','mjpeg','-'],{timeout:30000,maxBuffer:4000000});
  } finally { fs.rmSync(tmp,{recursive:true}); }
  const reg = await api('/media',{media_type:'video'});
  if (!reg.upload_url.startsWith('https://') || !reg.media_id) throw Error('Invalid upload registration');
  const form = new FormData();
  for (const [key,value] of Object.entries(reg.upload_parameters)) form.append(key,value);
  form.append('file',new Blob([bytes],{type:'video/mp4'}),'reel.mp4');
  const upload = await fetch(reg.upload_url,{method:'POST',body:form,signal:AbortSignal.timeout(120000),redirect:'error'});
  if (!upload.ok) throw Error('Video upload HTTP '+upload.status);
  for (let i=0;i<36;i++) {
    const {status} = await api('/media/'+reg.media_id);
    if (status === 'succeeded') return {source_type:'video_id',media_id:reg.media_id,cover_image_content_type:'image/jpeg',cover_image_data:cover.toString('base64')};
    if (status === 'failed') break;
    await wait(5000);
  }
  throw Error('Pinterest video not ready');
}

async function publish(post) {
  const board_id = await boardId();
  if (!board_id) throw Error('Missing board ID');
  const payload = {board_id, title:post.pin.title.slice(0,100), description:post.pin.caption.slice(0,500),
    link:'https://toolsmaya.com/' + (post.slug ? 'tools/'+encodeURIComponent(post.slug) : ''),
    media_source:await media(post)};
  post.pin.status='review';
  save();
  try {
    const result = await api('/pins',payload);
    if (!result.id) throw Error('Missing Pin ID');
    post.pin={id:result.id,board_id,status:'published'};
    console.log('Published https://www.pinterest.com/pin/'+result.id+'/');
  } catch(e) {
    if (e.status >= 400 && e.status < 500 && e.status !== 408) post.pin.status='pending';
    throw e;
  } finally { save(); }
}

if (!token) console.warn('::warning::Pinterest waiting for PINTEREST_ACCESS_TOKEN');
else {
  const pending = data.posted.filter(p=>p.fbId && p.igId && p.pin?.status==='pending');
  const post = pending.at(-1);
  if (post) {
    await publish(post);
    if (pending.length > 1) await publish(pending[0]);
  }
  else console.log('No pending Pins');
}
