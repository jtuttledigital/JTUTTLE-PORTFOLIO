// Reproduce the public Brand Designer's default campaign board as a browser
// capture. This is NOT its PDF export. Start Chrome with a fresh user-data-dir
// and --remote-debugging-port=9333; run this script from the portfolio root.
import fs from 'node:fs/promises';
const endpoint = process.env.BRAND_CHROME_CDP || 'http://127.0.0.1:9333';
const output = process.argv[2] || 'public/projects/brand-designer/handoff-current.png';
const target = await (await fetch(`${endpoint}/json/new?https://brand-designer-three.vercel.app/`, {method:'PUT'})).json();
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
let id=0; const pending=new Map(); socket.addEventListener('message',(event)=>{const message=JSON.parse(event.data); const call=pending.get(message.id); if(!call)return; pending.delete(message.id); if(message.error)call.reject(new Error(JSON.stringify(message.error)));else call.resolve(message.result);});
function send(method,params={}) { return new Promise((resolve,reject)=>{const callId=++id;pending.set(callId,{resolve,reject});socket.send(JSON.stringify({id:callId,method,params}));}); }
async function evaluate(expression) {const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true}); if(result.exceptionDetails)throw new Error(JSON.stringify(result.exceptionDetails)); return result.result.value;}
const delay=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:1080,height:900,deviceScaleFactor:5/3,mobile:false});
  for(let attempt=0;attempt<80;attempt++) {if(await evaluate(`!!document.querySelector('[data-brand-board]')`))break;await delay(250);}
  const metadata=await evaluate(`(async()=>{
    const board=document.querySelector('[data-brand-board]');
    const expected=['Make room for what matters.','Thoughtful design, made for the moments that move you forward.','Explore the collection','#3a303f','#fad2e1','#fff1f7','Newsreader','Hanken Grotesk'];
    if(!board || expected.some(value=>!board.textContent.includes(value))) throw Error('Default brand board did not match the reference; aborting.');
    await document.fonts.ready;
    const fontFaces=await Promise.all(['700 16px Newsreader','400 16px "Hanken Grotesk"'].map(s=>document.fonts.load(s,'Explore the collection Brand Name')));
    await document.fonts.ready;
    if(fontFaces.some(faces=>faces.length===0) || !document.fonts.check('700 16px Newsreader','Brand Name') || !document.fonts.check('400 16px "Hanken Grotesk"','Explore the collection')) throw Error('Required brand fonts unavailable.');
    await Promise.all([...board.querySelectorAll('img')].map(async image=>{await image.decode();if(!image.naturalWidth)throw Error('Image failed to decode.');}));
    // Same fixed 1080px export geometry from BrandBoardPreview's existing CSS.
    // Remove only the board's built-in outer radius: the portfolio frame owns it.
    board.dataset.exportMode='true'; board.style.width='1080px'; board.style.borderRadius='0';
    document.body.replaceChildren(board); document.documentElement.style.cssText='margin:0;padding:0;background:#0a0a0a;'; document.body.style.cssText='margin:0;padding:0;min-width:0;background:#0a0a0a;';
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const rect=board.getBoundingClientRect(); const button=[...board.querySelectorAll('button')].find(e=>e.textContent.trim()==='Explore the collection');
    const text=document.createRange(); text.selectNodeContents(button); const t=text.getBoundingClientRect(); const b=button.getBoundingClientRect();
    return {rect:rect.toJSON(),button:b.toJSON(),text:t.toJSON(),fonts:[...document.fonts].filter(f=>['Newsreader','Hanken Grotesk'].includes(f.family)).map(f=>({family:f.family,weight:f.weight,status:f.status})),source:location.href};
  })()`);
  const {width,height}=metadata.rect;
  if(Math.abs(width-1080)>0.1 || height<500 || height>900)throw Error(`Unexpected board dimensions: ${width}×${height}`);
  const screenshot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});
  await fs.writeFile(output,Buffer.from(screenshot.data,'base64'));
  console.log(JSON.stringify({output,...metadata},null,2));
} finally {socket.close(); await fetch(`${endpoint}/json/close/${target.id}`).catch(()=>{});}
