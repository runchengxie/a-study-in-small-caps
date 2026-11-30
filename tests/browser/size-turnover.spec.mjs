import {test,expect} from '@playwright/test';
const route='investigations/smallcap-style-attribution/';
test('size/turnover explorer preserves conditional coverage across samples and windows',async({page})=>{
 await page.goto(route);const root=page.locator('[data-size-turnover]');await expect(root.locator('select').first()).toBeEnabled();await expect(root.locator('[data-interaction-table] tr')).toHaveCount(25);
 const summary=root.locator('[data-interaction-summary]');await expect(summary).toContainText('-0.8 percentage points');
 const heat=root.locator('[data-interaction-heatmap] svg');await heat.focus();await page.keyboard.press('ArrowRight');await expect(root.locator('[data-interaction-readout]')).toContainText('Turnover group 2');
 await root.locator('[data-interaction="metric"]').selectOption('coverage');await expect(heat.locator('text').filter({hasText:/98/}).first()).toBeVisible();
 await root.locator('[data-interaction="window"]').selectOption('20d');await expect(summary).toContainText('-0.87 percentage points');await root.locator('[data-interaction="sample"]').selectOption('archive');await expect(summary).toContainText('-0.75 percentage points');
 await page.locator('#locale-toggle').click();await expect(root.locator('h3')).toContainText('交叉效应');await expect(summary).toContainText('135');
 await page.setViewportSize({width:390,height:844});await root.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await expect(root.locator('[data-interaction-legs] svg')).toHaveAttribute('data-chart-motion',/ready|reduced/);
});
test('static size/turnover evidence retains both legs, exact table and disabled controls',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(route);const root=page.locator('[data-size-turnover]');await expect(root.locator('select').first()).toBeDisabled();await expect(root.locator('[data-interaction-table] tr')).toHaveCount(25);await expect(root.locator('[data-interaction-legs]')).toContainText('Low turnover');await expect(root).toContainText('not executable portfolio returns');await context.close();
});
