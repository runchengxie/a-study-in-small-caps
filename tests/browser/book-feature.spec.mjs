import {test,expect} from '@playwright/test';
test('cover compares displayed bids with the source study', async ({page})=>{
  await page.setViewportSize({width:360,height:790});
  for(const path of ['./','investigations/']){
    await page.goto(path);
    const feature=page.locator('#book-feature');
    await expect(feature.locator('strong')).toHaveText(['67.68%','10.28%']);
    await expect(feature.locator('a')).toHaveAttribute('href',/investigations\/exit-liquidity-and-turnover\/$/);
    expect(await feature.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  }
});

test('use a referring language only until the reader sets a preference',async({page})=>{
  const url='investigations/?lang=zh-CN#book-feature';
  await page.goto(url);
  await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
  await page.locator('#locale-toggle').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
});
