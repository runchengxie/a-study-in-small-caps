import {test,expect} from '@playwright/test';
test('chart entrance replays on re-entry and preserves hover and keyboard values',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('./');
 const chart=page.locator('#home-return-chart');await chart.scrollIntoViewIfNeeded();
 await expect(chart).toHaveAttribute('data-chart-motion','ready');
 await expect.poll(async()=>Number(await chart.getAttribute('data-chart-replays'))).toBeGreaterThan(0);
 const count=Number(await chart.getAttribute('data-chart-replays'));
 await page.locator('footer').scrollIntoViewIfNeeded();await expect(chart).toHaveAttribute('data-chart-visible','false');
 await chart.scrollIntoViewIfNeeded();await expect.poll(async()=>Number(await chart.getAttribute('data-chart-replays'))).toBeGreaterThan(count);
 await chart.hover();await expect(chart).toHaveAttribute('data-chart-hover','true');
 const before=await page.locator('#home-return-readout').textContent();await chart.focus();await page.keyboard.press('ArrowLeft');await expect(page.locator('#home-return-readout')).not.toHaveText(before);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(chart).toHaveAttribute('data-chart-motion','reduced');
 expect(await chart.evaluate(el=>el.getAnimations().length)).toBe(0);
});
test('regenerated figures receive shared motion and static no-JS stays complete',async({page,browser})=>{
 await page.goto('atlas/');const svg=page.locator('#atlas-chart svg');await svg.scrollIntoViewIfNeeded();await expect(svg).toHaveAttribute('data-chart-motion',/ready|reduced/);
 await svg.evaluate(el=>el.setAttribute('data-old-figure','true'));const options=await page.locator('#atlas-metric option').evaluateAll(es=>es.map(e=>e.value));await page.locator('#atlas-metric').selectOption(options[1]);await expect(svg).not.toHaveAttribute('data-old-figure');await expect(svg).toHaveAttribute('data-chart-motion',/ready|reduced/);
 const context=await browser.newContext({javaScriptEnabled:false,baseURL:test.info().project.use.baseURL});
 try{const p=await context.newPage();await p.goto('./');const chart=p.locator('#home-return-chart');await chart.scrollIntoViewIfNeeded();await expect(chart).toBeVisible();await expect(chart).not.toHaveAttribute('data-chart-motion');expect(await chart.locator('path').count()).toBeGreaterThan(0);}finally{await context.close();}
});
test('live motion cancels on system preference change without retracing the scroll-owned series',async({page})=>{
 await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('./');const chart=page.locator('#home-return-chart');await chart.scrollIntoViewIfNeeded();
 await expect.poll(()=>chart.evaluate(el=>el.getAnimations().filter(a=>a.playState==='running').length),{intervals:[16],timeout:2000}).toBeGreaterThan(0);
 expect(await chart.locator('path').evaluate(el=>el.getAnimations().length)).toBe(0);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(chart).toHaveAttribute('data-chart-motion','reduced');
 expect(await chart.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0);
});
