import {test,expect} from '@playwright/test';
test('compact navigation retains grouped destinations and consistent sizing',async({page})=>{
 for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  for(const lang of ['en','zh']){
   await page.goto('./');await page.evaluate(l=>{localStorage.setItem('smallcaps-locale',l)},lang);await page.reload();
   const primary=page.locator('.site-header nav');await expect(primary.locator('a')).toHaveCount(5);await expect(primary).toHaveCSS('font-size','13px');
   await expect(page.locator('.site-header')).toHaveCSS('height','108px');
   await primary.locator('a').nth(1).click();await expect(page.locator('.section-nav a')).toHaveCount(3);
   await expect(page.locator('.site-header nav')).toHaveCSS('font-size','13px');
   await page.locator('.section-nav a').nth(1).click();await expect(page).toHaveURL(/roadmap\//);await expect(page.locator('.section-nav [aria-current=page]')).toHaveCount(1);
   await page.locator('.section-nav a').nth(2).click();await expect(page).toHaveURL(/atlas\//);
   await page.locator('.site-header nav a').last().click();await expect(page.locator('.section-nav a')).toHaveCount(2);
   await page.locator('.section-nav a').last().click();await expect(page).toHaveURL(/history\//);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
 }
});
