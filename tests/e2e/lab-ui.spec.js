const { test, expect } = require('@playwright/test');

test.beforeEach(async ({page}) => {
  await page.addInitScript(()=>localStorage.setItem('workflow_automation_lab_tour_seen_v1','true'));
  await page.goto('/frontend/');
  await expect(page.locator('#view-home')).toBeVisible();
});

async function practice(page, mobile) {
  if (mobile) {
    await page.getByRole('button',{name:'เปิดเมนูหลัก'}).click();
    await page.locator('#mobile-nav-tab-practice').click();
  } else await page.locator('#nav-tab-practice').click();
  await expect(page.getByRole('heading',{name:'พื้นที่ฝึกทำ Workflow'})).toBeVisible();
}

test('home artwork, all 16 characters and roadmap remain usable', async ({page},testInfo) => {
  const mobile = testInfo.project.name === 'mobile';
  await expect(page.locator('.home-workflow-art img')).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('home.png'),fullPage:true});
  await page.locator('.tech-crew summary').click();
  const crew=page.locator('.tech-crew-grid img');
  await expect(crew).toHaveCount(16);
  for (const img of await crew.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty('complete',true);
    await expect(img).not.toHaveJSProperty('naturalWidth',0);
  }
  if(mobile){await page.getByRole('button',{name:'เปิดเมนูหลัก'}).click();await page.locator('#mobile-nav-tab-roadmap').click();}
  else await page.locator('#nav-tab-roadmap').click();
  await expect(page.locator('#view-roadmap')).toBeVisible();
  await expect(page.locator('#view-roadmap .ui-icon').first()).toBeVisible();
  await page.screenshot({path:testInfo.outputPath('roadmap.png'),fullPage:true});
});

test('practice handles real editing, failed checks, solution simulation and stale feedback', async ({page},testInfo) => {
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  const mobile=testInfo.project.name==='mobile';
  await practice(page,mobile);
  await expect(page.locator('#practice-run-content')).toContainText('พร้อมลอง Workflow');
  if(!mobile) {
    await page.getByRole('button',{name:/เปิดดูขั้นที่ 2/}).click();
    await expect(page.locator('#practice-objectives')).toContainText('Spreadsheet');
  }
  await page.getByRole('button',{name:'ส่งตรวจด่านนี้',exact:true}).click();
  await expect(page.locator('#level-check-modal')).toBeVisible();
  await expect(page.locator('#level-check-header')).toContainText('ยังไม่ผ่าน');
  await page.locator('#level-check-modal').getByRole('button',{name:'ปิดผลตรวจ'}).click();
  page.once('dialog',dialog=>dialog.accept());
  await page.getByRole('button',{name:'วางเฉลยตัวอย่าง',exact:true}).click();
  await expect(page.locator('.workflow-node')).toHaveCount(3);
  await page.getByRole('textbox',{name:'ชื่อฟอร์มต้นทาง',exact:true}).fill('ฟอร์มทีมงาน 🤖');
  await expect(page.getByRole('textbox',{name:'ชื่อฟอร์มต้นทาง',exact:true})).toHaveValue('ฟอร์มทีมงาน 🤖');
  if(!mobile) await expect(page.locator('#block-popover')).toBeVisible();
  if(mobile)await page.getByRole('button',{name:'ปิดหน้าต่างตั้งค่า',exact:true}).click();
  await page.getByRole('button',{name:'จำลองการทำงาน',exact:true}).click();
  await expect(page.locator('#run-modal')).toBeVisible();
  await expect(page.locator('#practice-run-content')).toContainText('3 ขั้นตอน');
  await expect(page.locator('#practice-run-content')).toContainText('ข้อความแจ้งเตือนจำลอง');
  await page.locator('#run-modal').getByRole('button',{name:'ปิดผลจำลอง'}).click();
  await page.getByRole('button',{name:'ส่งตรวจด่านนี้',exact:true}).click();
  await expect(page.locator('#level-check-header')).toContainText('ผ่านการประเมินแล้ว');
  await page.locator('#level-check-modal').getByRole('button',{name:'ปิดผลตรวจ'}).click();
  await page.screenshot({path:testInfo.outputPath('practice.png'),fullPage:true});
  await expect(page.locator('body')).toHaveAttribute('data-app-mode','practice');
  expect(await page.locator('#workspace-viewport').evaluate(el=>el.clientHeight)).toBeGreaterThan(180);
  if(mobile){await page.locator('#mobile-dock').getByRole('button',{name:'บล็อก',exact:true}).click();}
  await page.locator('#palette-search').fill('Spreadsheet');
  await page.locator('#palette-container').getByRole('button').first().click();
  await expect(page.locator('.workflow-node')).toHaveCount(4);
  await expect(page.locator('#practice-run-content')).toContainText('พร้อมลอง Workflow');
  expect(errors).toEqual([]);
});
