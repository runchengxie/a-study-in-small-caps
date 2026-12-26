import {test,expect} from '@playwright/test';
test('cover compares displayed bids with the source study', async ({page})=>{
  await page.setViewportSize({width:360,height:790});
  for(const path of ['./','investigations/']){
    await page.goto(path);
    const feature=page.locator('#book-feature');
    await expect(feature.locator('.bid-slip')).toHaveCount(10);
    await expect(feature.locator('.bid-levels')).toContainText('Bid levels 1–10');
    await expect(feature.locator('strong')).toHaveText(['67.68%','10.28%']);
    await expect(feature.locator('a.text-link')).toHaveAttribute('href',/investigations\/exit-liquidity-and-turnover\/$/);
    expect(await feature.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  }
});

test('use a referring language only until the reader sets a preference',async({page})=>{
  const url='investigations/?lang=zh-CN#book-feature';
  await page.goto(url);
  await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
  await expect(page.locator('.bid-levels .lang-zh')).toBeVisible();
  await expect(page.locator('.bid-levels .lang-zh')).toHaveText('买一至买十 · 示意图');
  await page.locator('#locale-toggle').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang','en');
});

test('all six print figures fit, identify their source and export at 4:5',async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.goto('investigations/');
  const box=page.locator('.book-downloads');
  await box.locator('summary').click();
  for(const lang of ['en','zh']){
    const rows=box.locator('.lang-'+lang+' .download-row');
    await expect(rows).toHaveCount(3);
    expect(await box.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    for(let i=0;i<3;i++){
      const row=rows.nth(i);
      const url=await row.locator('a').getAttribute('href');
      const tab=await page.context().newPage();
      await tab.goto(new URL(url,page.url()).href);
      await expect(tab.locator('metadata')).toContainText('SRC-EXECUTION-COSTS sha256:');
      expect(await tab.locator('text').evaluateAll(nodes=>nodes.every(node=>{
        const b=node.getBBox();
        return b.x>=30 && b.x+b.width<=1050 && b.y>=0 && b.y+b.height<=1350;
      }))).toBe(true);
      if(i===1) for(const value of ['67.68%','10.28%','306,483']) await expect(tab.locator('svg')).toContainText(value);
      await tab.close();
      const download=page.waitForEvent('download');
      await row.locator('button').click();
      const file=await download;
      expect(file.suggestedFilename()).toBe('INV-007-'+lang+'-'+(i+1)+'.png');
      const bytes=await (await import('node:fs/promises')).readFile(await file.path());
      expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1080,1350]);
    }
    if(lang==='en')await page.locator('#locale-toggle').click();
  }
});

test('vector originals remain available without client scripts',async({browser,baseURL})=>{
  const page=await browser.newPage({javaScriptEnabled:false,baseURL});
  await page.goto('investigations/');
  await page.locator('.book-downloads summary').click();
  await expect(page.locator('.book-downloads a:visible')).toHaveCount(3);
  await expect(page.locator('.book-downloads button:visible')).toHaveCount(0);
  await page.close();
});
