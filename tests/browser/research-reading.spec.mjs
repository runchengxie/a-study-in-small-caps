import {test,expect} from '@playwright/test';
import fs from 'node:fs';
const research=JSON.parse(fs.readFileSync(new URL('../../src/data/research.json',import.meta.url),'utf8'));
const reading=JSON.parse(fs.readFileSync(new URL('../../src/data/research-reading.json',import.meta.url),'utf8'));
for(const width of [1366,390])for(const lang of ['en','zh']){
 test(`research summaries and reading path stay readable: ${width}px ${lang}`,async({page})=>{
  await page.setViewportSize({width,height:844});
  await page.goto('./');await page.evaluate(l=>localStorage.setItem('smallcaps-locale',l),lang);
  for(const chapter of research.investigations){
   await page.goto(`investigations/${chapter.slug}/`);
   const summary=page.locator('[data-chapter-summary]');
   await expect(summary).toHaveAttribute('data-chapter-summary',chapter.id);
   await expect(summary).toContainText(reading.chapters[chapter.id].scope[lang]);
   await expect(summary).toContainText(chapter.nextSteps[0][lang]);
   await expect(page.locator('[data-reading-path] ol a')).toHaveCount(4);
   await expect(page.locator('[data-reading-path] .account-prerequisite a')).toHaveAttribute('href',/targets-shares-and-cash\//);
   for(const context of await page.locator('[data-comparison-context]').all()){
    await expect(context.locator('dt')).toHaveCount(4);
    await expect(context).toContainText(reading.labels.cost[lang]);
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),chapter.slug).toBeTruthy();
  }
  await page.goto('reading-guide/');
  const links=page.locator('[data-reading-path] ol a');
  for(let i=0;i<4;i++)await expect(links.nth(i)).toContainText(reading.path[i].title[lang]);
  await links.nth(1).click();await expect(page).toHaveURL(/size-turnover-and-robustness\//);
 });
}
test('summary, route and comparison conditions remain available without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
 await page.goto('http://127.0.0.1:4381/a-study-in-small-caps/investigations/smallcap-style-attribution/');
 await expect(page.locator('[data-chapter-summary]')).toContainText(reading.chapters['INV-012'].scope.en);
 await expect(page.locator('[data-reading-path] ol a')).toHaveCount(4);
 await expect(page.locator('[data-comparison-context="style"]')).toContainText(reading.contexts.style.cost.en);
 await context.close();
});
