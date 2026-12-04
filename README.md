PocketTrack – Personal Income and Expense Management System

About PocketTrack

PocketTrack is an offline-ready personal income and expense manager built with HTML, CSS, and vanilla JavaScript. Users can add, edit, delete, search, filter, and sort financial records in their browser using LocalStorage without needing an internet connection, user account, or backend server.

Key highlights:

Dashboard & Totals: Displays total income, total expenses, current balance, and recent transactions at a glance.

Transaction Management: Supports adding, editing, deleting, searching, sorting, and filtering records by category, type, and date range.

Reports & Analytics: Summarizes expenses by category and tracks monthly income versus expenses across preset or custom date ranges.

Preferences & Privacy: Stores all data locally on the device and supports multiple currencies (NPR, USD, INR, EUR, GBP) and date formats.

Run the project

Extract the ZIP file.

Open the PocketTrack folder.

Double-click index.html to launch the Dashboard in a modern browser.

For best results, use Chrome, Edge, Firefox, or Safari.

No installation, backend, database server, login, or API is required. The application has no external font, library, API, or network dependency and can run offline.

Code organization

The project separates layout, styling, data storage, and application logic into focused files:

HTML Pages (index.html, incomes.html, expenses.html, transactions.html, reports.html, settings.html): Provide the shared app shell, sidebar navigation, transaction modal form, and #pageContent container where each page renders.

CSS Styles (style.css, dashboard.css): Define the color palette, frosted-glass cards, responsive grid layouts, mobile slide-out drawer, form controls, tables, and the balance card styling.

JavaScript Modules:

storage.js and transactions.js: Handle LocalStorage persistence, transaction add/edit/delete operations, categories, and total calculations.

reports.js: Filters transactions by report period (month, last, 3months, year, all, or custom).

script.js: Controls page rendering, search/filter/sort logic, modal state, toast notifications, and UI event listeners.

Data and privacy

Transactions and preferences are stored in the browser's LocalStorage on the device where the site is opened. They are not synced between browsers or devices. Clearing browser site data can remove saved transactions. Export or backup functionality is not included in this version. Consider keeping a separate backup before clearing browser data.

Verification performed

JavaScript syntax validation completed for every .js file.

LocalStorage and transaction CRUD logic tested with a mocked browser storage environment.

HTML local asset references checked.

ZIP archive integrity checked after packaging.

Notes

The app intentionally opens directly on the Dashboard and has no authentication or logout.

The interface follows the pastel pink/white and navy reference direction.

No sample transactions or fabricated financial totals are preloaded.