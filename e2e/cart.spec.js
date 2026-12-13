const { test, expect } = require('@playwright/test');

test('Complete shopping cart scenario', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle('Shopping Cart');

    await expect(page.locator('#items'))
        .toHaveText('장바구니가 비어 있습니다.');

    // 1. Add two books
    await page.locator('#product').selectOption('book');
    await page.locator('#quantity').fill('2');
    await page.locator('#addButton').click();

    await expect(page.locator('#subtotal'))
        .toHaveText('30,000원');

    await expect(page.locator('#finalTotal'))
        .toHaveText('33,000원');

    // 2. Add three pens
    await page.locator('#product').selectOption('pen');
    await page.locator('#quantity').fill('3');
    await page.locator('#addButton').click();

    await expect(page.locator('#subtotal'))
        .toHaveText('33,000원');

    // 3. Apply a ten percent discount
    await page.locator('#discount').fill('10');
    await page.locator('#discountButton').click();

    await expect(page.locator('#discountAmount'))
        .toHaveText('3,300원');

    await expect(page.locator('#finalTotal'))
        .toHaveText('32,700원');

    // 4. Update book quantity
    const bookRow = page.locator('.item')
        .filter({ hasText: '책' });

    await bookRow.locator('input').fill('4');

    await bookRow.getByRole('button', {
        name: '수량 변경'
    }).click();

    await expect(page.locator('#subtotal'))
        .toHaveText('63,000원');

    await expect(page.locator('#shippingFee'))
        .toHaveText('0원');

    await expect(page.locator('#finalTotal'))
        .toHaveText('56,700원');

    // 5. Remove books
    await bookRow.getByRole('button', {
        name: '삭제'
    }).click();

    await expect(page.locator('#subtotal'))
        .toHaveText('3,000원');

    await expect(page.locator('#finalTotal'))
        .toHaveText('5,700원');

    // 6. Optional intentional failure
    if (process.env.FORCE_E2E_FAILURE === 'true') {
        await expect(page.locator('#finalTotal'))
            .toHaveText('999,999원', {
                timeout: 1000
            });
    }
});
