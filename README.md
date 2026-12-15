# LibraDesk - Library Management System

A complete, responsive library management dashboard built with HTML5, CSS3, and vanilla JavaScript. It uses browser LocalStorage, so all records remain available after a refresh without a backend or database setup.

## Features

- Dashboard with live inventory and transaction statistics
- Add, edit, view, search, filter, and delete books
- Add, edit, view, search, and delete students
- Issue available books and automatically update stock
- Return issued books and highlight overdue records
- Search and filter transaction history
- Input validation, confirmation prompts, and success/error notifications
- Responsive desktop, tablet, and mobile layout
- Realistic sample data on first launch

## Run the Project

1. Download or clone this repository.
2. Open `index.html` in any modern browser.
3. Use the sidebar to manage books, students, and transactions.

No build step, package installation, or server is required.

## Data Storage

The application stores its data under the `libraDeskData` key in browser LocalStorage. Clearing site data from the browser removes all records and restores the sample data on the next launch.

## Project Files

- `index.html` - application structure and interface
- `style.css` - responsive design and animations
- `script.js` - data, validation, CRUD, issuing, returning, and rendering logic

## Demo Workflow

1. Add a book from **Books**.
2. Add a student from **Students**.
3. Open **Transactions** and select **Issue a Book**.
4. Choose the student, available book, issue date, and due date.
5. Return the book from the transaction table.
6. Refresh the page to confirm the records persist.
