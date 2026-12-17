import { test } from "@hipanel-core/fixtures";
import { expect, Locator, Page } from "@playwright/test";
import Index from "@hipanel-core/page/Index";
import { UniqueId } from "@hipanel-core/shared/lib";

test.describe("Ensure I can change serial to real @hipanel-module-stock", () => {

  let indexPage: Index;

  test.beforeEach(async ({ page }) => {
    indexPage = new Index(page);
    await page.goto("/stock/part/index?PartSearch[partno]=SC815TQ-600WB&PartSearch[dst_name_in]=TEST-DS-02");
    await expect(page).toHaveTitle("Parts");
    await indexPage.hasRowsOnTable(1);
  });

  test("Set serial as part ID @manager", async ({ page }) => {
    await indexPage.chooseNumberRowOnTable(1);
    await indexPage.clickDropdownBulkButton("Bulk actions", "Set serial");
    await setSerialAsPartId(page);
  });

  test("Set real serial for one part @manager", async ({ page }) => {
    await indexPage.chooseNumberRowOnTable(1);
    await indexPage.clickDropdownBulkButton("Bulk actions", "Set real serials");
    await tryToSetTwoRealSerialsForOnePart("test_real_serials_1", page);
    await setRealSerial("test_real_serials_1", page);
  });

  test("Find a part by its old serial and see it on the part page @manager", async ({ page }) => {
    const oldSerial = await indexPage.getValueInColumnByNumberRow("Serial", 1);
    const newSerial = UniqueId.generate("test_serial_");

    await indexPage.chooseNumberRowOnTable(1);
    await indexPage.clickDropdownBulkButton("Bulk actions", "Set serial");
    await setSerial(newSerial, page);

    await searchByOldSerial(indexPage, newSerial);
    await indexPage.hasRowsOnTable(0);

    await searchByOldSerial(indexPage, oldSerial);
    await indexPage.hasRowsOnTable(1);
    await page.getByRole("link", { name: newSerial, exact: true }).click();

    await expect(oldSerialsOnPartPage(page)).toContainText(`: ${oldSerial}`);
  });
});

async function setSerial(serial: string, page: Page) {
  await page.locator("#set-serial-form div[class*=serial] input").fill(serial);
  await page.locator("text=Submit").click();
  await seeSerialInGrid(serial, page);
}

async function seeSerialInGrid(serial: string, page: Page) {
  await expect(page.getByRole("link", { name: serial, exact: true })).toHaveCount(1);
}

async function searchByOldSerial(indexPage: Index, serial: string) {
  await indexPage.setFilter("old_serial_ilike", serial);
  await indexPage.submitSearchButton();
}

function oldSerialsOnPartPage(page: Page): Locator {
  return page.locator("tr", { has: page.locator("th", { hasText: "Old serials" }) }).locator("td");
}

async function setSerialAsPartId(page: Page) {
  const id = await page.locator("#set-serial-form input[id*=id]").inputValue();
  await page.locator("#set-serial-form div[class*=serial] input").fill(id);
  await page.locator("text=Submit").click();
  await seeSerialInGrid(id, page);
}

async function tryToSetTwoRealSerialsForOnePart(realSerial: string, page: Page) {
  await page.locator("textarea[id*=serials]").fill(`${realSerial}, ${realSerial}`);
  await page.locator("text=Save").click();
  await expect(page.locator("text=Serial numbers should have been put in the same amount as the selected parts")).toHaveCount(1);
}

async function setRealSerial(realSerial: string, page: Page) {
  await page.locator("textarea[id*=serials]").fill(`${realSerial}`);
  await page.locator("text=Save").click();
  await seeSerialInGrid(realSerial, page);
}
