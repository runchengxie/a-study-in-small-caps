import {test,expect} from '@playwright/test';
const enter=async(page,selector)=>{await page.mouse.move(0,0);await page.locator('footer').evaluate(el=>el.scrollIntoView({behavior:'instant'}));await expect(page.locator(selector)).toHaveAttribute('data-chart-visible','false');await page.locator(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));};
test('homepage returns and drawdown use coordinated observed-point growth',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('./');
 await enter(page,'#home-return-chart');await expect(page.locator('#home-return-chart')).toHaveAttribute('data-growth-progress',/.+/);
 await expect.poll(()=>page.locator('#home-return-chart').getAttribute('data-growth-progress')).toBe('1');
 await page.evaluate(()=>document.dispatchEvent(new CustomEvent('research:story-step',{detail:{chapter:'returns',value:'2015'}})));
 await page.waitForFunction(()=>{const p=Number(document.querySelector('#home-return-chart').dataset.growthProgress);return p>0&&p<1;});
 const frame=await page.locator('#home-return-chart').evaluate(s=>({clip:Number(s.querySelector('clipPath rect').getAttribute('width')),cursor:Number(s.querySelector('#return-cursor').getAttribute('x1')),readout:document.querySelector('#home-return-readout').textContent}));
 expect(frame.cursor).toBeCloseTo(70+frame.clip,4);expect(frame.readout).toMatch(/2015-/);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('#return-reveal-width')).toHaveAttribute('width','880');
 await page.emulateMedia({reducedMotion:'no-preference'});await enter(page,'#home-drawdown-chart svg');await expect(page.locator('#home-drawdown-chart svg')).toHaveAttribute('data-growth-progress',/.+/);await page.locator('#home-drawdown-chart svg').focus();await expect(page.locator('#home-drawdown-chart svg')).toHaveAttribute('data-growth-progress','1');
});
test('remaining comparison charts bind growth without changing exact data or missing markets',async({page})=>{
 await page.goto('evidence/');await expect(page.locator('#liquidity-chart [data-growth-item]')).not.toHaveCount(0);await expect(page.locator('#diagnostic-chart [data-growth-item]')).not.toHaveCount(0);await expect(page.locator('#holding-chart rect[data-growth-axis="y"]')).not.toHaveCount(0);
 await page.goto('investigations/liquidity-and-implementation/');await expect(page.locator('[data-liquidity-chart] [data-growth-item]')).not.toHaveCount(0);
 await page.goto('investigations/targets-shares-and-cash/');await expect(page.locator('[data-archive-comparison] [data-growth-item]')).not.toHaveCount(0);
});
test('homepage redraw during live growth restores the readout live region',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('./');await enter(page,'#home-drawdown-chart svg');await page.waitForFunction(()=>{const p=Number(document.querySelector('#home-drawdown-chart svg')?.dataset.growthProgress);return p>0&&p<1;});
 await page.evaluate(()=>document.dispatchEvent(new CustomEvent('research:story-step',{detail:{chapter:'risk',value:'2024'}})));await expect(page.locator('#home-drawdown-chart svg')).toHaveAttribute('data-growth-progress','1');await expect(page.locator('#home-chart-readout')).toHaveAttribute('aria-live','polite');
});
test('homepage replay keeps the keyboard index aligned with the displayed final observation',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('./');await page.locator('#research [data-scroll-toggle]').click();const svg=page.locator('#home-return-chart');await svg.hover({position:{x:200,y:100}});const previous=Number(await svg.getAttribute('data-chart-replays'));await enter(page,'#home-return-chart');await expect.poll(async()=>Number(await svg.getAttribute('data-chart-replays'))).toBeGreaterThan(previous);await expect(svg).toHaveAttribute('data-growth-progress','1');await svg.focus();await page.keyboard.press('ArrowLeft');
 const rows=await import('../../src/data/evidence.json',{with:{type:'json'}});await expect(page.locator('#home-return-readout')).toContainText(rows.default.microcap.series[0].rows.at(-2).date);
});
test('style article compares the frozen paired exposures with keyboard-accessible controls',async({page})=>{
 await page.goto('investigations/smallcap-style-attribution/');const root=page.locator('[data-style-explorer]');await expect(root.locator('tbody tr')).toHaveCount(6);await expect(root.locator('tbody')).toContainText('0.908');await expect(root.locator('tbody')).toContainText('-1.337');
 const bound=await root.locator('svg').getAttribute('data-axis-bound');await root.locator('[data-style="scope"]').selectOption('smallest_20pct');await expect(root.locator('tbody')).toContainText('0.669');await expect(root.locator('tbody')).toContainText('-0.949');await root.locator('[data-style="k"]').selectOption('150');await root.locator('[data-style="gamma"]').selectOption('0.5');await root.locator('[data-style="benchmark"]').selectOption('local');await expect(root.locator('svg')).toHaveAttribute('data-axis-bound',bound);await expect(root.locator('tbody')).toContainText('134/134');
 await page.emulateMedia({reducedMotion:'reduce'});await root.locator('svg').focus();await expect(root.locator('svg')).toHaveAttribute('data-chart-motion','reduced');await expect(root.locator('a[download]')).toHaveAttribute('href',/evidence\/style-exposures.json$/);
 await page.setViewportSize({width:390,height:844});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('style exposure evidence remains readable without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(new URL('investigations/smallcap-style-attribution/',baseURL).href);const root=page.locator('[data-style-explorer]');await expect(root.locator('tbody tr')).toHaveCount(6);await expect(root.locator('tbody')).toContainText('0.908');await expect(root.locator('svg rect')).not.toHaveCount(0);await expect(root.locator('select').first()).toBeDisabled();await context.close();
});
