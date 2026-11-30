import {test,expect} from '@playwright/test';
const route='investigations/holding-period-and-hidden-losses/';
test('entry paths separate depth, completed waiting and an unrecovered lower bound',async({page})=>{
 await page.goto(route);const root=page.locator('[data-entry-explorer]');const selected=root.locator('[data-entry-selected]');
 await expect(root.locator('[data-entry-preset]').first()).toBeEnabled();await expect(selected).toContainText('2015-06-11');await expect(selected).toContainText('-51.27%');await expect(selected).toContainText('161');
 const chart=root.locator('[data-entry-chart] svg');await chart.focus();await page.keyboard.press('End');await expect(root.locator('[data-entry-readout]')).toContainText('2015-11-19');
 await root.locator('[data-entry-preset="2017-11-10"]').click();await expect(selected).toContainText('2019-03-05');await expect(selected).toContainText('480');await expect(selected).toContainText('318');
 await root.locator('[data-entry-preset="2026-02-24"]').click();await expect(selected).toContainText('Not yet observed');await expect(selected).toContainText('At least 192');
 await root.locator('[data-entry-next]').click();await root.locator('[data-entry-filter]').selectOption('censored');await expect(root.locator('tbody tr')).toHaveCount(16);await expect(root.locator('[data-entry-page]')).toContainText('1 / 1');await expect(root.locator('[data-entry-previous]')).toBeDisabled();
 await root.locator('[data-entry-date]').fill('2026-09-04');await root.locator('[data-entry-form] button').click();await expect(chart).toHaveAttribute('data-observations','1');await expect(selected).toContainText('Not yet observed');await expect(selected).toContainText('At least 0');
 for(const date of ['2015-06-13','2014-12-31','2026-09-05']){await root.locator('[data-entry-date]').fill(date);await root.locator('[data-entry-form] button').click();await expect(root.locator('[data-entry-error]')).toBeVisible();await expect(selected).toContainText('2026-09-04');}
 await page.locator('#locale-toggle').click();await expect(root.locator('h3')).toContainText('较差的时点');await expect(selected).toContainText('尚未观测到');await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test('entry examples and null recovery remain readable without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(new URL(route,baseURL).href);const root=page.locator('[data-entry-explorer]');await expect(root.locator('.entry-cards article')).toHaveCount(3);await expect(root.locator('tbody tr')).toHaveCount(3);await expect(root.locator('tbody tr').last()).toContainText('≥ 192');await expect(root.locator('tbody tr').last()).toContainText('—');await expect(root.locator('svg')).toHaveCount(1);await expect(root.locator('[data-entry-preset]').first()).toBeDisabled();await expect(root).toContainText('not an actual investor account');await context.close();
});
