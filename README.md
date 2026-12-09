# Flipkart Website Automation using Playwright

## Project Overview

This project automates an end-to-end shopping workflow on the Flipkart website using **Playwright with JavaScript**, following the **Page Object Model (POM)** design pattern.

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
├── .gitignore
└── README.md
```

## Scenarios Covered

1. Launch the Flipkart website.
2. Handle the login popup if displayed.
3. Search for `mobile`.
4. Verify the mobile search results heading.
5. Select the 10th and 11th products for comparison.
6. Verify that the comparison tray is displayed.
7. Check product availability.
8. Select an available product if the initially selected product is unavailable.
9. Add the available product to the cart.
10. Verify that the selected product is displayed in the cart.
11. Compare the product listing price with the cart total.

## Important Execution Notes

- The reference search heading provided in the assignment is `Showing 1 – 24 of 9,664 results for "mobile"`.
- Flipkart's live product count, prices, availability, and UI may change.
- The test validates the live search heading instead of relying on a fixed product count.
- If the initially selected product is unavailable, the automation checks subsequent products as a fallback.
- In the latest execution, the 13th product was selected because the initially checked products were unavailable for adding to the cart.
- The selected Nokia phone was added to the cart and verified.
- The observed listing price was ₹1,329, while the cart total was ₹1,339.

## Setup and Execution

### Prerequisites

- Node.js installed
- npm installed

### 1. Clone the repository

```bash
git clone https://github.com/shivsarode/flipkart-playwright-automation.git
cd flipkart-playwright-automation
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install Playwright browsers

```bash
npx playwright install
```

### 4. Run the automation

```bash
npx playwright test
```

### 5. View the HTML report

```bash
npx playwright show-report
```

## Test Execution Status

**Latest execution result: 1 Passed | 0 Failed | 0 Skipped**

The end-to-end automation test completed successfully in the latest reported execution.

The execution covered:
- Product search and search heading verification.
- Product comparison.
- Product availability handling.
- Add-to-cart operation.
- Cart product verification.
- Cart price verification.

**Scope note:** Cart quantity update to 2 and product removal are not included in the currently verified execution flow.

## Design Approach

- **Page Object Model:** Organizes page-specific locators and actions into reusable classes.
- **Reusable Methods:** Keeps browser interactions structured and maintainable.
- **Playwright Assertions:** Validates important UI elements and application behavior.
- **Availability Handling:** Supports fallback product selection when a product is unavailable.
- **Execution Logs:** Provides useful information about important test actions.

## GitHub Repository

https://github.com/shivsarode/flipkart-playwright-automation

---

**Developed using Playwright and JavaScript.**
