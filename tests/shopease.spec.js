import { test, expect } from '@playwright/test';

// Demo login credentials from login.html
const EMAIL = 'student@example.com';
const PASSWORD = 'Student123';

// Reusable function to log in
async function login(page) {
    await page.goto('http://localhost:5173/login.html');

    await page.getByTestId('login-email').fill(EMAIL);
    await page.getByTestId('login-password').fill(PASSWORD);

    await page.getByTestId('login-button').click();

    // Wait for successful login and redirection
    await expect(page).not.toHaveURL(/login\.html/);
}

// Test 1: Verify that the homepage loads correctly
test('ShopEase homepage should load successfully', async ({ page }) => {
    await login(page);

    await page.goto('http://localhost:5173/index.html');

    // Check the ShopEase logo in the navigation bar
    await expect(
        page.getByRole('link', { name: 'ShopEase.' })
    ).toBeVisible();

    // Check the Featured Products heading
    await expect(
        page.getByRole('heading', { name: 'Featured Products' })
    ).toBeVisible();
});

// Test 2: Verify that the products page loads
test('ShopEase products page should load', async ({ page }) => {
    await login(page);

    await page.goto('http://localhost:5173/products.html');

    // Verify the products page heading
    await expect(
        page.getByRole('heading', { name: 'Our Products' })
    ).toBeVisible();

    // Verify that the search field is visible
    await expect(
        page.getByPlaceholder('Search products...')
    ).toBeVisible();
});

// Test 3: Verify product search functionality
test('ShopEase should search for Wireless Headphones', async ({ page }) => {
    await login(page);

    await page.goto('http://localhost:5173/products.html');

    // Find the product search field
    const searchBox = page.getByPlaceholder('Search products...');

    // Search for headphones
    await searchBox.fill('Headphones');

    // Verify the matching product appears
    await expect(
        page.getByText('Wireless Headphones', { exact: true })
    ).toBeVisible();

    // Verify an unrelated product is filtered out
    await expect(
        page.getByText('Smartphone', { exact: true })
    ).toBeHidden();
});

// Test 4: Verify that filtering by category displays the correct products
test('ShopEase should filter products by category', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    const categoryDropdown = page.locator('#category-filter');
    const productCards = page.locator('.product-card');

    // Check that the category dropdown is visible
    await expect(categoryDropdown).toBeVisible();

    // Select Electronics
    await categoryDropdown.selectOption('electronics');

    // Verify that products are displayed
    await expect(productCards.first()).toBeVisible();

    // Check that every displayed product belongs to Electronics
    let productNames = await page.locator('.product-name').allTextContents();

    console.log('Electronics products displayed:', productNames);

    expect(productNames.length).toBeGreaterThan(0);
    expect(productNames).toContain('Wireless Headphones');
    expect(productNames).toContain('Smartphone');

    // Select Books
    await categoryDropdown.selectOption('books');

    productNames = await page.locator('.product-name').allTextContents();

    console.log('Books products displayed:', productNames);

    expect(productNames.length).toBeGreaterThan(0);
    expect(productNames).toContain('JavaScript The Good Parts');
    expect(productNames).toContain('Clean Code');

    // Verify that Electronics products are no longer displayed
    expect(productNames).not.toContain('Wireless Headphones');
});


// Test 5: Verify products are sorted by price
test('ShopEase should sort products by price', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    const sortDropdown = page.locator('#sort-filter');

    await expect(sortDropdown).toBeVisible();

    // Sort products from lowest to highest price
    await sortDropdown.selectOption('price-low');

    let prices = await page.locator('.product-price').allTextContents();

    let numericPrices = prices.map(price =>
        Number(price.replace(/[^\d.]/g, ''))
    );

    expect(numericPrices.length).toBeGreaterThan(1);

    // Verify ascending order
    expect(numericPrices).toEqual(
        [...numericPrices].sort((a, b) => a - b)
    );

    // Sort products from highest to lowest price
    await sortDropdown.selectOption('price-high');

    prices = await page.locator('.product-price').allTextContents();

    numericPrices = prices.map(price =>
        Number(price.replace(/[^\d.]/g, ''))
    );

    // Verify descending order
    expect(numericPrices).toEqual(
        [...numericPrices].sort((a, b) => b - a)
    );
});

// Test 6: Verify Add to Cart
test('ShopEase should allow adding a product to the cart', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    // Find the first Add to Cart button
    const addToCartButton = page.getByRole('button', {
        name: /add to cart/i
    }).first();

    await expect(addToCartButton).toBeVisible();

    // Click Add to Cart
    await addToCartButton.click();

    // Verify that the cart count is visible
    await expect(page.locator('#cart-count')).toBeVisible();

    // Print the cart count for verification
    console.log(
        'Cart count after adding product:',
        await page.locator('#cart-count').innerText()
    );
});

// Test 7: Verify that clearing the search displays all products
test('ShopEase should display all products when search is cleared', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    const searchInput = page.locator('#search-input');
    const productCards = page.locator('.product-card');

    // Count all products before searching
    const initialCount = await productCards.count();

    // Search for a specific product
    await searchInput.fill('Wireless Headphones');

    await expect(page.locator('.product-name')).toContainText('Wireless Headphones');

    // Clear the search field
    await searchInput.fill('');

    // Verify that all products are displayed again
    await expect(productCards).toHaveCount(initialCount);

    console.log('Products displayed after clearing search:', initialCount);
});

// Test 8: Verify the search result for a nonexistent product
test('ShopEase should handle a nonexistent product search', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    const searchInput = page.locator('#search-input');
    const productCards = page.locator('.product-card');
    const noResults = page.locator('#no-results');

    // Search for a product that does not exist
    await searchInput.fill('XYZNonexistentProduct123');

    // Verify that no product cards are displayed
    await expect(productCards).toHaveCount(0);

    // Verify that the no-results message is displayed
    await expect(noResults).toBeVisible();

    console.log('No-results message:', await noResults.textContent());
});

// Test 9: Verify that resetting the category restores all products
test('ShopEase should restore all products when category is reset', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    const categoryDropdown = page.locator('#category-filter');
    const productCards = page.locator('.product-card');

    // Count products in the default view
    const initialCount = await productCards.count();

    // Filter products by Electronics
    await categoryDropdown.selectOption('electronics');

    const electronicsCount = await productCards.count();

    expect(electronicsCount).toBeGreaterThan(0);
    expect(electronicsCount).toBeLessThan(initialCount);

    // Reset the category
    await categoryDropdown.selectOption('all');

    // Verify that the original product count is restored
    await expect(productCards).toHaveCount(initialCount);

    console.log('Products before filtering:', initialCount);
    console.log('Products after resetting category:', await productCards.count());
});

// Test 10: Verify alphabetical sorting of products
test('ShopEase should sort products by name alphabetically', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    const sortDropdown = page.locator('#sort-filter');

    // Select Name: A to Z
    await sortDropdown.selectOption('name-asc');

    const productNames = await page.locator('.product-name').allTextContents();

    // Create a copy sorted alphabetically
    const sortedNames = [...productNames].sort((a, b) =>
        a.trim().localeCompare(b.trim())
    );

    // Compare displayed order with alphabetical order
    expect(productNames.map(name => name.trim())).toEqual(sortedNames.map(name => name.trim()));

    console.log('Products sorted alphabetically:', productNames);
});

// Test 11: Verify that invalid login credentials are rejected
test('ShopEase should reject invalid login credentials', async ({ page }) => {
    await page.goto('http://localhost:5173/login.html');

    // Enter incorrect credentials
    await page.getByTestId('login-email').fill('wrong@example.com');
    await page.getByTestId('login-password').fill('WrongPassword123');

    // Click the login button
    await page.getByTestId('login-button').click();

    // Verify that an error message appears
    const errorMessage = page.getByTestId('login-error');

    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Invalid email or password.');

    // Verify that the user remains on the login page
    await expect(page).toHaveURL(/login\.html/);

    console.log('Invalid login was rejected successfully.');
});

// Test 12: Verify that valid login credentials are accepted
test('ShopEase should allow login with valid credentials', async ({ page }) => {
    await page.goto('http://localhost:5173/login.html');

    // Enter valid demo credentials
    await page.getByTestId('login-email').fill('student@example.com');
    await page.getByTestId('login-password').fill('Student123');

    // Click the login button
    await page.getByTestId('login-button').click();

    // Verify that login succeeds by leaving the login page
    await expect(page).not.toHaveURL(/login\.html/);

    console.log('Valid login was successful.');
});

// Test 13: Verify that an empty login form cannot be submitted
test('ShopEase should prevent login when fields are empty', async ({ page }) => {
    await page.goto('http://localhost:5173/login.html');

    const emailInput = page.getByTestId('login-email');
    const passwordInput = page.getByTestId('login-password');
    const loginButton = page.getByTestId('login-button');

    // Verify that both fields are empty
    await expect(emailInput).toHaveValue('');
    await expect(passwordInput).toHaveValue('');

    // Attempt to submit the empty form
    await loginButton.click();

    // Verify that the browser blocks submission
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(page).toHaveURL(/login\.html/);

    // Check that the email field is marked as required
    await expect(emailInput).toHaveAttribute('required', '');

    // Check that the password field is marked as required
    await expect(passwordInput).toHaveAttribute('required', '');

    console.log('Empty login form validation test completed.');
});

// Test 14: Verify that an invalid email format is rejected
test('ShopEase should reject an invalid email format', async ({ page }) => {
    await page.goto('http://localhost:5173/login.html');

    const emailInput = page.getByTestId('login-email');
    const passwordInput = page.getByTestId('login-password');
    const loginButton = page.getByTestId('login-button');

    // Enter an invalid email and a password
    await emailInput.fill('student123');
    await passwordInput.fill('Student123');

    // Attempt to submit the form
    await loginButton.click();

    // Verify that the browser identifies the email as invalid
    const isValid = await emailInput.evaluate(input => input.checkValidity());

    expect(isValid).toBe(false);

    // Verify that the user remains on the login page
    await expect(page).toHaveURL(/login\.html/);

    console.log('Invalid email format was rejected.');
});

// Test 15: Verify that the product name and price are displayed correctly
test('ShopEase should display product name and price', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    // Locate the Wireless Headphones product card
    const productCard = page.locator('[data-testid="product-card-1"]');

    // Verify that the product card is visible
    await expect(productCard).toBeVisible();

    // Verify the product name
    await expect(productCard.locator('.product-name'))
        .toHaveText('Wireless Headphones');

    // Verify that the product price is visible and not empty
    const productPrice = productCard.locator('.product-price');

    await expect(productPrice).toBeVisible();
    await expect(productPrice).not.toBeEmpty();
    await expect(productPrice).toContainText('99.99');

    console.log('Product name and price verified successfully.');
});

// Test 16: Verify that adding multiple products updates the cart count
test('ShopEase should update cart count when multiple products are added', async ({ page }) => {
    await login(page);
    await page.goto('http://localhost:5173/products.html');

    // Locate the Add to Cart buttons for two different products
    const headphonesButton = page.getByTestId('add-to-cart-1');
    const smartphoneButton = page.getByTestId('add-to-cart-2');

    // Verify both buttons are visible
    await expect(headphonesButton).toBeVisible();
    await expect(smartphoneButton).toBeVisible();

    // Add Wireless Headphones
    await headphonesButton.click();

    // Add Smartphone
    await smartphoneButton.click();

    // Verify that the cart count is updated to 2
    const cartCount = page.locator('#cart-count');

    await expect(cartCount).toHaveText('2');

    console.log('Cart count after adding two different products:', await cartCount.textContent());
});

// Test 17: Verify that a product can be removed from the cart
test('ShopEase should allow removing a product from the cart', async ({ page }) => {
    await login(page);

    // Start with an empty cart for a predictable result
    await page.goto('http://localhost:5173/products.html');

    await page.evaluate(() => {
        localStorage.setItem('cart', JSON.stringify([]));
    });

    // Reload after clearing the cart
    await page.reload();

    // Add Wireless Headphones
    await page.getByTestId('add-to-cart-1').click();

    // Open the cart
    await page.goto('http://localhost:5173/cart.html');

    const cartItems = page.locator('#cart-items');

    // Verify that the product appears in the cart
    await expect(cartItems).toContainText('Wireless Headphones');

    // Find and click the remove button for the cart item
    const removeButton = cartItems.getByRole('button', {
        name: /remove/i
    });

    await expect(removeButton).toBeVisible();
    await removeButton.click();

    // Verify that the cart is empty
    await expect(page.locator('#empty-cart-msg')).toBeVisible();
    await expect(cartItems).not.toContainText('Wireless Headphones');

    console.log('Product was removed from the cart successfully.');
});
 // Test 18: Verify that a product can be added to and removed from the wishlist
test('ShopEase should allow adding and removing a product from the wishlist', async ({ page }) => {
    await login(page);

    // Open the products page
    await page.goto('http://localhost:5173/products.html');

    // Start with an empty wishlist
    await page.evaluate(() => {
        localStorage.setItem('wishlist', JSON.stringify([]));
    });

    // Reload to apply the cleared wishlist
    await page.reload();

    // Add Wireless Headphones to the wishlist
    const wishlistButton = page.getByTestId('wishlist-btn-1');

    await expect(wishlistButton).toBeVisible();
    await wishlistButton.click();

    // Verify the product was added to the wishlist
    await expect(page.getByTestId('toast')).toContainText('Wireless Headphones added to wishlist!');

    // Open the wishlist page
    await page.goto('http://localhost:5173/wishlist.html');

    // Verify that Wireless Headphones appears
    await expect(page.getByTestId('wishlist-item-1')).toBeVisible();
    await expect(page.locator('#wishlist-items')).toContainText('Wireless Headphones');

    // Remove Wireless Headphones from the wishlist
    await page.getByTestId('remove-wishlist-1').click();

    // Verify that the wishlist is empty
    await expect(page.locator('#empty-wishlist-msg')).toBeVisible();
    await expect(page.locator('#wishlist-items')).not.toContainText('Wireless Headphones');

    console.log('Wishlist add and remove functionality verified successfully.');
});

// Test 19: Verify that a product can be added to the cart from the wishlist
test('ShopEase should allow adding a wishlist product to the cart', async ({ page }) => {
    await login(page);

    // Clear the cart and wishlist for a predictable result
    await page.goto('http://localhost:5173/products.html');

    await page.evaluate(() => {
        localStorage.setItem('cart', JSON.stringify([]));
        localStorage.setItem('wishlist', JSON.stringify([1]));
    });

    // Open the wishlist page
    await page.goto('http://localhost:5173/wishlist.html');

    // Verify that Wireless Headphones is in the wishlist
    await expect(page.getByTestId('wishlist-item-1')).toBeVisible();

    // Add the wishlist product to the cart
    await page.getByTestId('add-to-cart-1').click();

    // Verify that the cart count becomes 1
    await expect(page.locator('#cart-count')).toHaveText('1');

    // Open the cart and verify the product
    await page.goto('http://localhost:5173/cart.html');

    await expect(page.getByTestId('cart-item-1')).toBeVisible();
    await expect(page.locator('#cart-items')).toContainText('Wireless Headphones');

    console.log('Wishlist product was successfully added to the cart.');
});