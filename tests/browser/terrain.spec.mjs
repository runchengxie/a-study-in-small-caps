import { test, expect } from '@playwright/test';
test('cover occupies the first screen and switches the publication identity', async ({page}) => {
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('./');
  await expect(page).toHaveTitle('a study in small caps');
  await expect(page.getByRole('heading', {level:1})).toHaveAccessibleName('a study in small caps');
  const bounds = await page.locator('#research').boundingBox();
  expect(bounds.y).toBeGreaterThanOrEqual(999);
  expect(bounds.y).toBeLessThanOrEqual(1001);
  await page.locator('#locale-toggle').click();
  await expect(page).toHaveTitle('小微盘研究');
  await expect(page.getByRole('heading', {level:1})).toHaveAccessibleName('小微盘研究');
  const sizes=await page.locator('.cover-micro').evaluate(n=>({glyph:parseFloat(getComputedStyle(n).fontSize),line:parseFloat(getComputedStyle(n.closest('.cover-line')).fontSize)}));
  expect(sizes.glyph/sizes.line).toBeCloseTo(.82,2);
  await page.locator('#theme-select').selectOption('dark');
  await expect(page.locator('.cover-micro')).toHaveText('微');
  await page.locator('#locale-toggle').click();
  await expect(page.locator('.cover-line').first()).toHaveText(/a study in/);
  await expect(page.locator('.cover-micro')).toBeHidden();
  await page.locator('#locale-toggle').click();
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await page.locator('.cover-enter').click();
  await expect(page).toHaveURL(/#research$/);
});

for (const viewport of [{width:1366,height:768},{width:375,height:667}]) {
 test(`cover entry stays within ${viewport.width}×${viewport.height}`, async ({page}) => {
  await page.setViewportSize(viewport);
  await page.goto('./');
  for(const language of ['en','zh']) {
   if(language==='zh')await page.locator('#locale-toggle').click();
   const entry=await page.locator('.cover-enter').boundingBox();
   const title=await page.locator('h1').boundingBox();
   const research=await page.locator('#research').boundingBox();
   expect(entry.y+entry.height).toBeLessThanOrEqual(viewport.height);
   expect(title.y+title.height).toBeLessThan(entry.y);
   expect(research.y).toBeCloseTo(viewport.height,0);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 });
}

test('linked timeline preserves its date across locales and follows the pointer',async({page})=>{
 await page.goto('./');
 const slider=page.locator('#history input'),time=page.locator('#history time');
 const worst=await time.textContent();
 await slider.press('Home');
 await expect(time).toHaveText('2015-01-05');
 await expect(page.locator('#history-nav')).toHaveText('1.00×');
 await slider.press('End');
 await expect(time).toHaveText('2026-09-04');
 await page.locator('#locale-toggle').click();
 await expect(time).toHaveText('2026-09-04');
 await page.locator('#history svg').hover({position:{x:2,y:30}});
 await expect(time).toHaveText(/^2015/);
 await page.locator('#history button').first().click();
 await expect(time).toHaveText(worst);
 await expect(page.locator('#episode-note')).toContainText('前高');
});
test('sell lab reads only reviewed snapshots',async({page})=>{
 await page.goto('./');
 const book=(await import('../../public/evidence/execution-costs.json',{with:{type:'json'}})).default.static;
 for(const row of book.rows.filter(r=>r.side==='sell')){
  await page.locator('#sell-lab select').selectOption(String(row.notionalCNY));
  await expect(page.locator('#sell-lab output')).toHaveText(row.cost.count.toLocaleString('en')+' · '+(100*row.coverage).toFixed(4)+'%');
 }
});
