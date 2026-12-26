import {test,expect} from '@playwright/test';
for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
 for(const lang of ['en','zh']){
  test(`research navigation groups old destinations: ${viewport.width}px ${lang}`,async({page})=>{
   await page.setViewportSize(viewport);
   await page.goto('./');await page.evaluate(l=>{localStorage.setItem('smallcaps-locale',l)},lang);await page.reload();
   const primary=page.locator('[data-aria="primaryNavigation"]');
   const secondary=page.locator('[data-aria="sectionNavigation"]');
   const labels=lang==='en'?{home:'Home',research:'Research',evidence:'Charts',topics:'Investigations',literature:'Literature & background',methods:'Methods & data'}:{home:'首页',research:'研究',evidence:'图表',topics:'专题研究',literature:'文献与背景',methods:'方法与数据'};
   await expect(primary.getByRole('link')).toHaveCount(3);
   const title=page.locator(viewport.width>=768?'.nameplate':'.brand-title');
   await expect(title).toBeVisible();
   const nameplate=await title.boundingBox();
   const controls=await page.locator('.header-controls').boundingBox();
   expect(nameplate.x+nameplate.width).toBeLessThanOrEqual(controls.x);
   if(viewport.width>=768) {
    expect(Math.abs(nameplate.x+nameplate.width/2-viewport.width/2)).toBeLessThan(2);
    expect(await title.innerText()).toMatch(/Small\s+Caps/);
   }
   await expect(page.locator('#particle-terrain')).toBeVisible();
   await expect(primary).toHaveCSS('font-size','13px');await expect(page.locator('.site-header')).toHaveCSS('height','108px');
   const research=primary.getByRole('link',{name:labels.research,exact:true});
   await research.click();
   await expect(secondary.getByRole('link')).toHaveCount(3);
   await expect(secondary.getByRole('link',{name:labels.topics,exact:true})).toHaveAttribute('aria-current','page');
   for(const [route,category] of [['literature/#LIT-004','literature'],['methods/#SRC-ARCHIVE','methods'],['history/#MC-C01','methods'],['roadmap/','topics'],['atlas/','topics'],['investigations/smallcap-style-attribution/#evidence-map','topics']]){
    await page.goto(route);
    await expect(research).toHaveAttribute('data-active','true');
    await expect(research).toHaveAttribute('aria-current','location');
    await expect(secondary.getByRole('link',{name:labels[category],exact:true})).toHaveAttribute('aria-current',/page|location/);
    await expect(secondary.locator('[aria-current]')).toHaveCount(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Horizontal overflow on ${route}, ${lang}, ${viewport.width}px`).toBeTruthy();
   }
   await secondary.getByRole('link',{name:labels.topics,exact:true}).click();
   for(const route of ['reading-guide/','roadmap/','atlas/'])await expect(page.locator(`main a[href$="/${route}"]`).first()).toBeVisible();
   await expect(page.locator('footer a[href$="/history/"]')).toBeVisible();
  });
 }
}
