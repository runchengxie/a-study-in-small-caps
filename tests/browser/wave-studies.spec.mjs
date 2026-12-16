import {test,expect} from '@playwright/test';

test.use({launchOptions:{executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH,
 args:['--disable-gpu','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']}});
const choose=(page,id)=>page.locator('[data-wave="'+id+'"]').click();
const uniform=(page,name)=>page.locator('#particle-terrain').evaluate((canvas,key)=>{
 const gl=canvas.getContext('webgl'),program=gl.getParameter(gl.CURRENT_PROGRAM);
 const value=gl.getUniform(program,gl.getUniformLocation(program,key));
 return typeof value==='number'?value:Array.from(value);
},name);

test('one particle buffer supports isolated studies, touch decay and a shareable combined mode',async({page})=>{
 await page.goto('motion-lab/?v=A');
 const canvas=page.locator('#particle-terrain');
 await expect(canvas).toBeVisible();
 await expect(page.locator('[data-wave=A1]')).toHaveAttribute('aria-pressed','true');
 expect(await uniform(page,'uStudy')).toEqual([0,0,0]);
 await canvas.evaluate(c=>window.originalWave=c.getContext('webgl').getParameter(c.getContext('webgl').ARRAY_BUFFER_BINDING));
 await choose(page,'A2');
 expect(await uniform(page,'uStudy')).toEqual([1,0,0]);
 await choose(page,'A3');
 expect(await uniform(page,'uStudy')).toEqual([0,1,0]);
 const hero=page.locator('.ef-pwave');
 await hero.evaluate(el=>{
  const r=el.getBoundingClientRect();
  el.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',clientX:r.width*.45,clientY:r.top+r.height*.65}));
 });
 await expect.poll(()=>uniform(page,'uHover')).toBeGreaterThan(.3);
 expect(Math.abs((await uniform(page,'uPulse'))[0])).toBeLessThan(500);
 await expect.poll(()=>uniform(page,'uHover')).toBeLessThan(.02);
 await choose(page,'A5');
 expect(await uniform(page,'uStudy')).toEqual([1,1,0]);
 expect(await canvas.evaluate(c=>window.originalWave===c.getContext('webgl').getParameter(c.getContext('webgl').ARRAY_BUFFER_BINDING))).toBe(true);
 await expect(page).toHaveURL(/v=A5/);
 await page.reload();
 await expect(page.locator('[data-wave=A5]')).toHaveAttribute('aria-pressed','true');
 await page.locator('#locale-toggle').click();
 await expect(page.locator('[data-wave=A5]')).toContainText('综合');
 await page.emulateMedia({reducedMotion:'reduce'});
 await expect(page.locator('#motion-toggle')).toBeHidden();
 expect(await uniform(page,'uHover')).toBe(0);
 await choose(page,'A1');
 await expect(page.locator('#overview')).toBeVisible();
});

test('descent keeps a composited frame and a readable chart on mobile',async({page})=>{
 await page.setViewportSize({width:375,height:740});
 await page.goto('motion-lab/?v=A4');
 await expect(page.locator('#particle-terrain')).toBeVisible();
 await page.evaluate(()=>scrollTo({top:innerHeight*.48,behavior:'instant'}));
 await expect.poll(()=>page.locator('.ef-pwave__sec--next').evaluate(el=>Number(el.style.opacity))).toBeGreaterThan(.8);
 await expect(page.locator('#history')).toBeInViewport();
 const frame=await page.screenshot({clip:{x:0,y:122,width:375,height:170}});
 const pixels=await page.evaluate(async bytes=>{
  const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
  const ctx=new OffscreenCanvas(bitmap.width,bitmap.height).getContext('2d');
  ctx.drawImage(bitmap,0,0);
  return Array.from(ctx.getImageData(0,0,bitmap.width,bitmap.height).data);
 },Array.from(frame));
 expect(pixels.filter((v,i)=>i%4===3&&v<250).length).toBe(0);
 expect(pixels.filter((v,i)=>i%4===0&&v>210).length).toBeGreaterThan(pixels.length/8);
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
 await choose(page,'A5');
 await page.locator('.cover-enter').click();
 await expect(page.locator('#history')).toBeInViewport();
 // The sticky controls cover the top of the viewport. Check the exposed area.
 await expect.poll(()=>page.evaluate(()=>{
  const bottom=document.querySelector('#wave-options').getBoundingClientRect().bottom;
  const chart=document.querySelector('#overview').getBoundingClientRect().top;
  const link=document.querySelector('.cover-enter').getBoundingClientRect().bottom;
  return Math.abs(chart-bottom)<=1 && link<=bottom;
 })).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(375);
});
