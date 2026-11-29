import {test,expect} from '@playwright/test';
test('bar geometry and counted labels grow together and settle exactly on interaction',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('atlas/');const svg=page.locator('#atlas-chart svg');await svg.evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.waitForFunction(()=>{const p=Number(document.querySelector('#atlas-chart svg')?.getAttribute('data-growth-progress'));return p>.05&&p<.95;});
 const sample=await svg.evaluate(svg=>{const g=svg.querySelector('[data-growth-item]'),r=g.querySelector('rect'),l=g.querySelector('[data-growth-value]');return {p:Number(svg.dataset.growthProgress),width:Number(r.getAttribute('width')),full:Number(r.dataset.growthFinalWidth),v:Number(l.dataset.growthValue),shown:Number(l.textContent.replaceAll(',',''))};});
 expect(sample.width).toBeCloseTo(sample.full*sample.p,5);expect(sample.shown).toBeCloseTo(sample.v*sample.p,3);
 await svg.hover();await expect(svg).toHaveAttribute('data-growth-progress','1');
 const final=await svg.evaluate(svg=>{const g=svg.querySelector('[data-growth-item]'),r=g.querySelector('rect'),l=g.querySelector('[data-growth-value]');return {width:Number(r.getAttribute('width')),full:Number(r.dataset.growthFinalWidth),value:Number(l.dataset.growthValue),shown:Number(l.textContent.replaceAll(',',''))};});expect(final.width).toBe(final.full);expect(final.shown).toBeCloseTo(final.value,3);
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#atlas-metric').selectOption({index:1});await expect(svg).toHaveAttribute('data-chart-motion','reduced');await expect(svg).not.toHaveAttribute('data-growth-progress',/0\./);
});
test('line reveals left to right using labels from actual observations and settles on keyboard input',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('evidence/');const svg=page.locator('#nav-chart svg');await svg.evaluate(el=>el.scrollIntoView({block:'center'}));
 await page.waitForFunction(()=>{const p=Number(document.querySelector('#nav-chart svg')?.getAttribute('data-growth-progress'));return p>.05&&p<.95;});
 const sample=await svg.evaluate(svg=>({p:Number(svg.dataset.growthProgress),label:svg.querySelector('[data-growth-line-label]').textContent,width:Number(svg.querySelector('clipPath rect').getAttribute('width'))}));expect(sample.width).toBeLessThan(730);expect(sample.label).toMatch(/\d{4}-\d{2}-\d{2} · NAV/);
 const date=sample.label.split(' · ')[0];expect(await page.locator('#nav-data').textContent()).toContain(date);
 await svg.focus();await page.keyboard.press('ArrowLeft');await expect(svg).toHaveAttribute('data-growth-progress','1');expect(await svg.locator('clipPath rect').getAttribute('width')).toBe('730');
});
test('live counters cancel on reduced motion and remain at exact final values',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('atlas/');const svg=page.locator('#atlas-chart svg');await svg.evaluate(el=>el.scrollIntoView({block:'center'}));await page.waitForFunction(()=>{const p=Number(document.querySelector('#atlas-chart svg')?.dataset.growthProgress);return p>.05&&p<.95;});
 await page.emulateMedia({reducedMotion:'reduce'});await expect(svg).toHaveAttribute('data-growth-progress','1');await page.waitForTimeout(150);await expect(svg).toHaveAttribute('data-growth-progress','1');
 expect(await svg.evaluate(s=>[...s.querySelectorAll('[data-growth-item]')].every(g=>g.querySelector('rect').getAttribute('width')===g.querySelector('rect').dataset.growthFinalWidth))).toBe(true);
});
test('negative and zero bars preserve their shared zero while labels count',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('atlas/');
 await page.evaluate(()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='signed-growth-test';s.setAttribute('role','img');s.setAttribute('tabindex','0');s.setAttribute('viewBox','0 0 200 100');s.innerHTML='<g data-growth-item><rect data-growth-zero="100" x="20" y="10" width="80" height="20"/><text data-growth-value="-8" x="110" y="25">-8</text></g><g data-growth-item><rect data-growth-zero="100" x="100" y="50" width="0" height="20"/><text data-growth-value="0" x="110" y="65">0</text></g>';document.querySelector('main').prepend(s);});
 const svg=page.locator('#signed-growth-test');await svg.evaluate(el=>el.scrollIntoView({block:'center'}));await page.waitForFunction(()=>{const p=Number(document.querySelector('#signed-growth-test')?.dataset.growthProgress);return p>.05&&p<.95;});
 const sample=await svg.evaluate(s=>{const p=Number(s.dataset.growthProgress),r=s.querySelector('rect');return {p,x:Number(r.getAttribute('x')),width:Number(r.getAttribute('width')),v:Number(s.querySelector('text').textContent)};});expect(sample.x).toBeCloseTo(100-80*sample.p,5);expect(sample.width).toBeCloseTo(80*sample.p,5);expect(sample.v).toBeCloseTo(-8*sample.p,3);
 await svg.focus();await expect(svg).toHaveAttribute('data-growth-progress','1');expect(await svg.locator('rect').first().getAttribute('x')).toBe('20');expect(await svg.locator('rect').last().getAttribute('width')).toBe('0');
});
test('focus before observer enrollment and focused re-entry never restart intermediate values',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('atlas/');
 await page.evaluate(()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='focused-growth';s.setAttribute('role','img');s.setAttribute('tabindex','0');s.setAttribute('viewBox','0 0 200 80');s.innerHTML='<g data-growth-item><rect data-growth-zero="20" x="20" y="10" width="80" height="20"/><text data-growth-value="8" x="110" y="25">8</text></g>';document.querySelector('main').prepend(s);s.focus();});
 const svg=page.locator('#focused-growth');await expect(svg).toHaveAttribute('data-chart-visible','true');await expect(svg).toHaveAttribute('data-chart-replays','0');expect(await svg.locator('rect').getAttribute('width')).toBe('80');
 await page.evaluate(()=>document.querySelector('footer').scrollIntoView());await expect(svg).toHaveAttribute('data-chart-visible','false');await svg.evaluate(el=>el.scrollIntoView());await expect(svg).toHaveAttribute('data-chart-visible','true');await expect(svg).toHaveAttribute('data-chart-replays','0');
});
