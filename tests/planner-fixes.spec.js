const fs = require('node:fs');
const { test, expect } = require('@playwright/test');

// Text of a PDF as [{ page, str, size, x, right, y }], in points from the bottom left.
// Reads the booklet the page would download, or the given file.
async function pdfItems(page, file) {
  await page.waitForFunction(() => window.pdfjsLib);
  const base64 = file ? fs.readFileSync(file).toString('base64') : null;
  return page.evaluate(async base64 => {
    const data = base64
      ? Uint8Array.from(atob(base64), c => c.charCodeAt(0))
      : generateFullPlanningBooklet('arraybuffer');
    const pdf = await window.pdfjsLib.getDocument({ data }).promise;
    const items = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const { items: found } = await (await pdf.getPage(n)).getTextContent();
      found.filter(i => i.str.trim()).forEach(i => items.push({
        page: n, str: i.str, size: i.transform[0], x: i.transform[4], right: i.transform[4] + i.width, y: i.transform[5],
      }));
    }
    return items;
  }, base64);
}

const A4_WIDTH = 595;
const textOf = items => items.map(i => i.str).join(' ');

function expectInsidePage(items) {
  const outside = items.filter(i => i.x < 0 || i.right > A4_WIDTH).map(i => i.str);
  expect(outside).toEqual([]);
}

async function saveContact(page, fields) {
  await page.locator('#toggle-contact-edit').click();
  for (const [name, value] of Object.entries(fields)) {
    await page.locator(`#contact-${name}-input`).fill(value);
  }
  await page.locator('#save-contact-info').click();
}

async function downloadFrom(page, button) {
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  return download;
}

test('readings in the PDF booklet are body-sized with room between lines', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value="first1"]').check();
  const items = await pdfItems(page);

  const start = items.findIndex(i => i.str.startsWith('But the souls of the just'));
  expect(start).toBeGreaterThan(-1);
  const [line, next] = items.slice(start);
  expect(line.size).toBeLessThanOrEqual(12);
  expect(line.y - next.y).toBeGreaterThan(line.size * 1.15);
});

test('saved contact details survive a reload and a language change', async ({ page }) => {
  await page.goto('/');
  await saveContact(page, { description: 'Ask for Sister Mary', phone: '041 555 0100', address: '1 Church Street' });
  await page.reload();

  await expect(page.locator('#contact-phone')).toContainText('041 555 0100');
  await expect(page.locator('#contact-address')).toContainText('1 Church Street');
  await page.locator('#language-selector').selectOption('af');
  await expect(page.locator('#contact-description')).toHaveText('Ask for Sister Mary');
});

test('the standard contact description follows the page language after saving', async ({ page }) => {
  await page.goto('/');
  await saveContact(page, { phone: '041 555 0100' });
  await page.locator('#language-selector').selectOption('af');
  await expect(page.locator('#contact-description')).toContainText('Vir spesifieke leiding');
});

test('contact details from a parish link are printed in the booklet', async ({ page }) => {
  await page.goto('/?church_name=St%20Test&contact_phone=0415550199&contact_address=1%20Church%20Street');
  const text = textOf(await pdfItems(page));
  expect(text).toContain('St Test');
  expect(text).toContain('0415550199');
  expect(text).toContain('1 Church Street');
});

test('edits made on a parish link are kept after a reload', async ({ page }) => {
  await page.goto('/?church_name=St%20Test&contact_phone=0415550199');
  await saveContact(page, { phone: '041 555 0100' });
  await page.locator('#church-name').fill('St Other');
  await page.reload();
  await expect(page.locator('#contact-phone')).toContainText('041 555 0100');
  await expect(page.locator('#church-name')).toHaveValue('St Other');
});

test('the theme filter does not drop readings that were already chosen', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value="first1"]').check();
  await page.locator('input[value="gospel2"]').check();
  await page.locator('#theme-filter').selectOption('trust');
  await expect(page.locator('input[value="first1"]')).toHaveCount(0);

  expect(textOf(await pdfItems(page))).toContain('But the souls of the just');

  await page.locator('input[value="psalm1"]').check();
  await page.locator('#theme-filter').selectOption('');
  for (const id of ['first1', 'psalm1', 'gospel2']) {
    await expect(page.locator(`input[value="${id}"]`)).toBeChecked();
  }
  await page.reload();
  await expect(page.locator('input[value="first1"]')).toBeChecked();
});

test('reset clears the readings and the theme filter', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value="psalm1"]').check();
  await page.locator('#theme-filter').selectOption('trust');
  await page.locator('#reset-app').click();
  await expect(page.locator('#theme-filter')).toHaveValue('');
  await expect(page.locator('input[type="radio"]')).toHaveCount(16);
  await expect(page.locator('input[type="radio"]:checked')).toHaveCount(0);
});

test('the readings booklet holds all sixteen readings in full', async ({ page }) => {
  await page.goto('/');
  await page.locator('.download-btn[data-type="readings"]').first().click();
  const text = (await page.locator('#document-content').innerText()).replace(/\s+/g, ' ');
  const missing = await page.evaluate(
    text => window.readings.filter(r => !window.PlannerLogic.readingBlocks(r).every(b => text.includes(b.text))).map(r => r.id), text);
  expect(missing).toEqual([]);

  const download = await downloadFrom(page, page.locator('#generate-document-pdf'));
  const items = await pdfItems(page, await download.path());
  expectInsidePage(items);
  for (const heading of ['Wisdom 3:1-9', 'Psalm 103', 'Romans 6:3-9', 'Luke 23:33, 39-43']) {
    expect(textOf(items)).toContain(heading);
  }
});

test('a chosen psalm is printed with the response after every verse', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value="psalm1"]').check();
  const items = await pdfItems(page);
  const responses = items.filter(i => i.str.startsWith('R. The Lord is my shepherd'));
  expect(textOf(items)).toContain('Douay-Rheims Bible');
  expect(responses).toHaveLength(5); // once at the start, then after each of four verses
  expectInsidePage(items);
});

test('the order of service lists the parts of each liturgy', async ({ page }) => {
  await page.goto('/');
  const mass = page.locator('#funeral-mass-details');
  for (const part of ['Liturgy of the Word', 'First Reading', 'Homily', 'Eucharistic Prayer', 'Communion']) {
    await expect(mass).toContainText(part);
  }
  await page.locator('#language-selector').selectOption('af');
  await expect(mass).toContainText('Eerste Lesing');
});

test('downloads, headings and preview follow the chosen language, which is remembered', async ({ page }) => {
  await page.goto('/');
  await page.locator('#language-selector').selectOption('af');
  await expect(page.locator('.reading-group h4').first()).toHaveText('Eerste Leesstuk');
  await page.reload();
  await expect(page.locator('#language-selector')).toHaveValue('af');
  await expect(page.locator('html')).toHaveAttribute('lang', 'af');

  await page.locator('.download-btn[data-type="checklist"]').first().click();
  await expect(page.locator('#document-content')).toContainText('Kontak gemeentepriester of kantoor');
  await expect(page.locator('#document-content')).not.toContainText('Contact parish priest');

  const booklet = textOf(await pdfItems(page));
  expect(booklet).toContain('Begrafnisbeplanningsboekie');
  expect(booklet).not.toContain('Order of Service');
});

for (const lang of ['en', 'af', 'xh']) {
  test(`long names, hours and titles stay on the page (${lang})`, async ({ page }) => {
    await page.goto('/');
    await page.locator('#language-selector').selectOption(lang);
    await page.locator('#church-name').fill('St Bernadette Catholic Church and Community Centre, Walmer, Gqeberha');
    await saveContact(page, {
      phone: '041 555 0100',
      email: 'a.very.long.parish.office.address@st-bernadette-catholic-church.example.org',
      address: '1 Church Street\nWalmer\nGqeberha\n6070',
      hours: 'Monday to Friday 08:00-13:00, Saturday 09:00-12:00, closed on Sundays and on all public holidays except Easter',
    });
    for (const id of ['first1', 'psalm1', 'second1', 'gospel1']) await page.locator(`input[value="${id}"]`).check();

    expectInsidePage(await pdfItems(page));
    for (const type of ['checklist', 'program', 'vigil']) {
      await page.locator(`.download-btn[data-type="${type}"]`).first().click();
      const download = await downloadFrom(page, page.locator('#generate-document-pdf'));
      expectInsidePage(await pdfItems(page, await download.path()));
    }
  });
}

test('a wide cover image keeps its shape and leaves room for the details below', async ({ page }) => {
  await page.goto('/');
  await saveContact(page, { phone: '041 555 0100', email: 'office@example.org', address: '1 Church Street\nWalmer\nGqeberha' });
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 300;
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#cover-image-input').setInputFiles({ name: 'cover.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
  await page.waitForFunction(() => window.coverImageData);

  // The booklet draws exactly one image; read its size from the PDF's drawing commands
  const placed = await page.evaluate(async () => {
    const pdf = await window.pdfjsLib.getDocument({ data: generateFullPlanningBooklet('arraybuffer') }).promise;
    const { fnArray, argsArray } = await (await pdf.getPage(1)).getOperatorList();
    const image = fnArray.indexOf(window.pdfjsLib.OPS.paintImageXObject);
    const [width, , , height] = argsArray[fnArray.lastIndexOf(window.pdfjsLib.OPS.transform, image)];
    return { width, height };
  });
  expect(placed.width / placed.height).toBeCloseTo(2, 1);

  // The date sits below the last contact line, not on top of one
  const cover = (await pdfItems(page)).filter(i => i.page === 1);
  const date = cover.find(i => i.str.startsWith('Generated on'));
  const lowest = Math.min(...cover.filter(i => i !== date).map(i => i.y));
  expect(lowest - date.y).toBeGreaterThan(date.size);
});

test('the Word version can be chosen by mouse and by keyboard', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#downloads .relative').first();
  const word = card.locator('[data-format="docx"]');
  const arrow = card.locator('.format-menu-btn');

  await arrow.click();
  await expect(word).toBeVisible();
  await word.click();
  await expect(word).toBeHidden();
  const download = await downloadFrom(page, page.locator('#generate-document-pdf'));
  expect(download.suggestedFilename()).toBe('checklist_document.docx');
  await page.locator('#close-document').click();

  // The main button now says DOCX, and does what it says
  const main = page.locator('.download-btn[data-type="checklist"]').first();
  await expect(main).toContainText('DOCX');
  await main.click();
  await expect(page.locator('#generate-document-pdf')).toHaveText('Generate DOCX');
  await page.locator('#close-document').click();

  await arrow.focus();
  await page.keyboard.press('Enter');
  await expect(word).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(word).toBeHidden();
});

test('the page never scrolls sideways', async ({ page }) => {
  await page.goto('/');
  for (const lang of ['en', 'af', 'xh']) {
    await page.locator('#language-selector').selectOption(lang);
    await page.locator('#pdf-viewer canvas').first().waitFor();
    for (const width of [320, 360, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, `${lang} at ${width}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('all three card deck downloads work, with the text on the cards', async ({ page, context }) => {
  const planner = await context.newPage();
  await planner.goto('/');
  await page.goto('/last-conversations-deck/');
  await expect(page.locator('#generate-table-pdf')).not.toBeEmpty();

  const table = await downloadFrom(page, page.locator('#generate-table-pdf'));
  const tableItems = await pdfItems(planner, await table.path());
  expectInsidePage(tableItems);
  expect(textOf(tableItems)).toContain('Who do I trust to make medical decisions');

  const cards = await downloadFrom(page, page.locator('#generate-cards-pdf'));
  const mm = 72 / 25.4;
  const offCard = (await pdfItems(planner, await cards.path())).filter(i => {
    const left = (i.x < 107 * mm ? 20 : 110) * mm; // cards start 20mm and 110mm from the left
    return i.x < left || i.right > left + 85 * mm;
  });
  expect(offCard.map(i => i.str)).toEqual([]);

  const word = await downloadFrom(page, page.locator('#generate-docx'));
  expect(word.suggestedFilename()).toBe('conversation-deck-en.docx');
});
