import fs from 'node:fs/promises';
const sample = async page => { await page.locator('#lec-sample').click(); };
const convert = async page => { await page.locator('#lec-run').click(); };
const text = async (page,id) => (await page.locator(id).innerText()).trim();
const output = async page => page.locator('#lec-output').inputValue();
const file = async (page,name,buffer) => page.locator('#lec-file').setInputFiles({name,mimeType:'text/plain',buffer});
const getDownload = async page => {
  const pending=page.waitForEvent('download');
  await page.locator('#lec-download').click();
  const d=await pending;
  return {name:d.suggestedFilename(),bytes:await fs.readFile(await d.path())};
};
export const cases = [
  {kind:'normal',name:'mixed sample converts to LF with exact byte counts',async run({page,check,capture}){
    await sample(page);await capture?.('input',page.locator('#lec-inputs'));await convert(page);
    check(await text(page,'#lec-count-lf'),'1','one original LF');
    check(await text(page,'#lec-count-crlf'),'1','one original CRLF');
    check(await text(page,'#lec-count-cr'),'1','one original CR');
    check(await text(page,'#lec-count-size'),'6','six output bytes');
    check(await output(page),'A\nB\nC\n','normalized preview');
    const d=await getDownload(page);check([...d.bytes],[65,10,66,10,67,10],'exact LF bytes');
    await capture?.('result',page.locator('#lec-result'));
  }},
  {kind:'normal',name:'CRLF output downloads exact Windows bytes',async run({page,check}){
    await sample(page);await page.locator('#lec-target').selectOption('CRLF');await convert(page);
    const d=await getDownload(page);
    check([...d.bytes],[65,13,10,66,13,10,67,13,10],'exact CRLF bytes');
    check(await text(page,'#lec-count-size'),'9','nine output bytes');
    check(d.name,'converted-mixed-sample.txt','download name');
  }},
  {kind:'normal',name:'CR target writes exact legacy newline bytes',async run({page,check}){
    await sample(page);await page.locator('#lec-target').selectOption('CR');await convert(page);
    const d=await getDownload(page);
    check([...d.bytes],[65,13,66,13,67,13],'exact CR bytes');
    check(await text(page,'#lec-count-size'),'6','six output bytes');
  }},
  {kind:'boundary',name:'UTF-8 BOM and multibyte text stay byte exact without added final newline',async run({page,check}){
    await file(page,'unicode.txt',Buffer.from([239,187,191,195,169,13,10,90]));
    await page.locator('#lec-status').filter({hasText:'File ready to convert.'}).waitFor();
    await convert(page);
    const d=await getDownload(page);
    check([...d.bytes],[239,187,191,195,169,10,90],'preserved BOM and UTF-8 bytes');
    check(await text(page,'#lec-count-size'),'7','seven bytes, no new final newline');
    check(await text(page,'#lec-count-crlf'),'1','one CRLF');
  }},
  {kind:'invalid',name:'invalid UTF-8 file clears stale download then valid text recovers',async run({page,check}){
    await sample(page);await convert(page);
    await file(page,'bad.txt',Buffer.from([255,10]));
    await page.locator('#lec-status').filter({hasText:'not valid UTF-8'}).waitFor();
    check(await page.locator('#lec-download').isEnabled(),false,'stale download disabled');
    check(await output(page),'','stale preview cleared');
    await page.locator('#lec-text').fill('X\nY');await convert(page);
    check(await output(page),'X\nY','valid pasted text recovers');
    check([...((await getDownload(page)).bytes)],[88,10,89],'recovered valid bytes');
  }},
  {kind:'invalid',name:'empty and binary files reject conversion and recover from mixed sample',async run({page,check}){
    await convert(page);
    check(await text(page,'#lec-status'),'Choose nonempty UTF-8 text up to 2 MiB.','empty input message');
    check(await page.locator('#lec-download').isEnabled(),false,'no empty download');
    await file(page,'binary.dat',Buffer.from([0,1,13]));
    await page.locator('#lec-status').filter({hasText:'Binary or unsupported control'}).waitFor();
    check(await page.locator('#lec-download').isEnabled(),false,'binary cannot download');
    await sample(page);await convert(page);
    check(await text(page,'#lec-count-size'),'6','sample recovery');
    check(await page.locator('#lec-download').isEnabled(),true,'download recovered');
  }},
  {kind:'repeat',name:'target change and clear invalidate old output before reconversion',async run({page,check}){
    await sample(page);await convert(page);
    await page.locator('#lec-target').selectOption('CRLF');
    check(await page.locator('#lec-download').isEnabled(),false,'target change clears old output');
    check(await output(page),'','preview cleared on target change');
    await convert(page);check(await text(page,'#lec-count-size'),'9','CRLF reconversion correct');
    await page.locator('#lec-clear').click();
    check(await page.locator('#lec-target').inputValue(),'LF','reset target');
    check(await output(page),'','clear empties result');
    check(await page.locator('#lec-download').isEnabled(),false,'clear blocks old download');
  }}
];
