import {test,expect} from '@playwright/test';
test('common support keeps nine groups, zero-day denominator and selection across thresholds and locales',async({page})=>{
 await page.goto('investigations/what-is-small/');
 const root=page.locator('[data-common-support]');
 await expect(root.locator('[data-support-cell]')).toHaveCount(9);
 expect(await root.locator('.support-grid').evaluate(table=>table.parentElement.scrollHeight<=table.parentElement.clientHeight)).toBeTruthy();
 await expect(root.locator('[data-support-cell][aria-pressed=true]')).toHaveAttribute('data-support-cell','1:1');
 await expect(root.locator('[data-support-count]')).toHaveText('4 / 9');
 await expect(root.locator('[data-support-period]')).toHaveText('2020-01-02 – 2024-12-31');
 const initial=await root.locator('[data-support-details] td').allTextContents();
 for(const [n,count] of [['50',3],['150',2],['1',4]]){
  await root.locator('[data-support-threshold]').selectOption(n);
  await expect(root.locator('[data-support-cell]')).toHaveCount(9);
  await expect(root.locator('[data-supported=true]')).toHaveCount(count);
  await expect(root.locator('[data-support-count]')).toHaveText(`${count} / 9`);
  await expect(root.locator('[data-support-details] td')).toHaveText(initial);
 }
 await root.locator('[data-support-cell="0:0"]').focus();await page.keyboard.press('Enter');
 await expect(root.locator('[data-support-cell="0:0"]')).toHaveAttribute('aria-pressed','true');
 await root.locator('[data-support-threshold]').selectOption('150');
 await page.locator('#locale-toggle').click();
 await expect(root.locator('[data-support-threshold]')).toHaveValue('150');
 await expect(root.locator('[data-support-cell="0:0"]')).toHaveAttribute('aria-pressed','true');
 await expect(root).toContainText('零观测天数');
 await expect(root.locator('[data-support-cell="1:2"] [data-support-minima]')).toHaveText('美股 79 · A股 542');
 await page.setViewportSize({width:390,height:844});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test('common support publishes the default two-market table without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false,baseURL});const page=await context.newPage();
 await page.goto('investigations/what-is-small/');
 const root=page.locator('[data-common-support]');
 await expect(root.locator('[data-support-details] tr')).toHaveCount(2);
 await expect(root.locator('[data-support-count]')).toHaveText('4 / 9');
 await expect(root.locator('[data-support-period]')).toHaveText('2020-01-02 – 2024-12-31');
 await expect(root.locator('[data-support-threshold]')).toBeDisabled();
 await expect(root.locator('[data-support-cell]').first()).toBeDisabled();
 await context.close();
});

test('common support atlas exposes all eighteen market cells with exact count metrics',async({page})=>{
 await page.goto('atlas/');await page.locator('#atlas-panel').selectOption('common-support');
 await expect(page.locator('#atlas-body tr')).toHaveCount(18);
 await page.locator('#atlas-metric').selectOption('empty_days');
 await page.locator('[data-dimension="market"]').selectOption('A-share');
 await page.locator('[data-dimension="cap_bucket"]').selectOption('0');
 await page.locator('[data-dimension="adv_bucket"]').selectOption('2');
 await expect(page.locator('#atlas-body tr')).toHaveCount(1);
 await expect(page.locator('#atlas-body')).toContainText('1,163');
 await page.locator('#locale-toggle').click();await expect(page.locator('#atlas-title')).toContainText('观察标的数');
});
