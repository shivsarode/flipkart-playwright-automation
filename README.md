# Flipkart Website Automation using Playwright

## Project Overview
This project automates selected end-to-end scenarios on the Flipkart website using **Playwright with JavaScript** and the **Page Object Model (POM)** design pattern.

The automation covers product search, product comparison, product availability checks, adding an available product to the cart, and cart price verification.

## Tech Stack
- JavaScript
- Node.js
- Playwright Test
- Page Object Model (POM)

## Project Structure
```text
unbox-flipkart-automation/
│
├── pages/
│   ├── homePage.js
│   ├── searchResultsPage.js
│   ├── productPage.js
│   └── cartPage.js
│
├── tests/
│   └── flipkart.e2e.spec.js
│
├── playwright.config.js
├── package.json
├── package-lock.json
└── README.md
```

## Scenarios Covered
1. Open the Flipkart website.
2. Handle the login popup if displayed.
3. Search for `mobile`.
4. Verify the mobile search results heading.
5. Select the 10th and 11th products for comparison.
6. Verify that the comparison tray is displayed.
7. Check product availability.
8. Add an available product to the cart.
9. Verify that the selected product is displayed in the cart.
10. Compare the product listing price with the cart total.

## Important Execution Notes
- The reference search heading provided in the assignment is `Showing 1 – 24 of 9,664 results for "mobile"`.
- Flipkart's live product count can change. The test checks the live heading rather than requiring the reference count to remain unchanged.
- If the original 10th product is unavailable, the test checks subsequent products and uses an available product. In the latest execution, the 10th and 11th products were unavailable for adding to cart, and the 13th product was selected as a fallback.
- In the latest execution, the selected Nokia phone was verified in the cart. Its listing price was ₹1,329 and the cart total was ₹1,339, a difference of ₹10.

## Setup and Execution

### Prerequisites
- Node.js installed
- npm installed

### Install dependencies
```bash
npm install
```

### Install Playwright browsers
```bash
npx playwright install
```

### Run the automation
```bash
npx playwright test
```

### Open the HTML report
```bash
npx playwright show-report
```

## Current Execution Status
The latest execution successfully performed the search, comparison, product availability check, add-to-cart operation, and cart price verification.

**Not covered in the current execution:** quantity update to 2 and product removal from the cart. These steps were skipped because the live Flipkart controls were inconsistent during testing.

The latest Playwright result was `1 skipped` and `0 failed`. This should not be interpreted as a fully passed assignment.

## Design Approach
- Page Object Model for maintainable page-specific code.
- Reusable page methods for browser interactions.
- Playwright assertions for verification.
- Availability checks to handle changes in live product listings.
- Console logs to make execution results easier to understand.