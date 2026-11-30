import {test,expect} from '@playwright/test';
const route='investigations/signal-strength-and-portfolio-breadth/';
test('K explorer keeps exact observations, missingness and fixed comparison axes',async({page})=>{
 await page.goto(route);const root=page.locator('[data-breadth-explorer]');await expect(root.locator('select').first()).toBeEnabled();await expect(root.locator('tbody tr')).toHaveCount(14);
 const chart=root.locator('[data-breadth-chart="exposure"] svg');const bound=await chart.getAttribute('data-bound');await chart.focus();await page.keyboard.press('End');await expect(root.locator('[data-breadth-readout]')).toContainText('400');await expect(root.locator('[data-breadth="k"]')).toHaveValue('400');await root.locator('[data-breadth="k"]').selectOption('150');await expect(root.locator('[data-breadth-readout]')).toContainText('150');await root.locator('[data-breadth="k"]').selectOption('400');
 const row=root.locator('tr[data-k="400"][data-gamma="0"]');await expect(row).toContainText('399.67');await expect(row).toContainText('107/134');await expect(row).toContainText('2.24%');
 await root.locator('[data-breadth="factor"]').selectOption('size_score');await expect(chart).toHaveAttribute('data-bound',bound);await root.locator('[data-breadth="basis"]').selectOption('local');await expect(chart).toHaveAttribute('data-bound',bound);
 await root.locator('[data-breadth="scope"]').selectOption('all');await expect(chart).toHaveAttribute('data-bound',bound);await root.locator('[data-breadth="signal"]').selectOption('signal_low_turnover_residual_size_lowvol_liquidity_returns');await expect(chart).toHaveAttribute('data-bound',bound);
 await expect(root.locator('[data-breadth="factor"] option[value="momentum_126_21d_score"]')).toHaveCount(0);
 await root.locator('[data-breadth="metric"]').selectOption('max_weight');await expect(root.locator('[data-breadth-chart="concentration"] svg')).toHaveAttribute('data-bound','0.15');
 await page.locator('#locale-toggle').click();await expect(root.locator('h3')).toContainText('扩大名单');await expect(root.locator('tbody')).toContainText('偏重前排');await expect(root.locator('[data-breadth="k"]')).toHaveValue('400');await expect(root.locator('[data-breadth="scope"]')).toHaveValue('all');await expect(root.locator('[data-breadth="metric"]')).toHaveValue('max_weight');await expect(root.locator('[data-breadth="factor"]')).toHaveValue('size_score');
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
test('K charts and exact default rows remain meaningful without JavaScript',async({browser,baseURL})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto(new URL(route,baseURL).href);const root=page.locator('[data-breadth-explorer]');
 await expect(root.locator('select').first()).toBeDisabled();await expect(root.locator('svg')).toHaveCount(2);await expect(root.locator('tbody tr')).toHaveCount(14);await expect(root.locator('tr[data-k="400"][data-gamma="0"]')).toContainText('2.24%');await expect(root.locator('a[download]')).toHaveAttribute('href',/style-exposures.json$/);await context.close();
});
