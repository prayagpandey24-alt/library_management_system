"use strict";

const STORAGE_KEY = "libraDeskData";
const today = () => new Date().toISOString().slice(0, 10);

const sampleData = {
  books: [
    { id: "BK-1001", title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Science", isbn: "9780262033848", quantity: 5, available: 4, createdAt: "2026-12-10T09:30:00.000Z" },
    { id: "BK-1002", title: "Clean Code", author: "Robert C. Martin", category: "Software Engineering", isbn: "9780132350884", quantity: 4, available: 3, createdAt: "2026-12-09T10:15:00.000Z" },
    { id: "BK-1003", title: "The Pragmatic Programmer", author: "Andrew Hunt & David Thomas", category: "Software Engineering", isbn: "9780135957059", quantity: 3, available: 3, createdAt: "2026-12-08T14:20:00.000Z" },
    { id: "BK-1004", title: "Database System Concepts", author: "Abraham Silberschatz", category: "Database", isbn: "9780073523323", quantity: 4, available: 2, createdAt: "2026-12-07T11:40:00.000Z" },
    { id: "BK-1005", title: "Artificial Intelligence: A Modern Approach", author: "Stuart Russell & Peter Norvig", category: "Artificial Intelligence", isbn: "9780134610993", quantity: 3, available: 3, createdAt: "2026-12-06T08:10:00.000Z" },
    { id: "BK-1006", title: "Operating System Concepts", author: "Silberschatz, Galvin & Gagne", category: "Computer Science", isbn: "9781119800361", quantity: 4, available: 4, createdAt: "2026-12-05T16:00:00.000Z" }
  ],
  students: [
    { id: "ST-2001", name: "Aarav Sharma", email: "aarav.sharma@college.edu", department: "Computer Science", phone: "9876543210", createdAt: "2026-12-01T09:00:00.000Z" },
    { id: "ST-2002", name: "Meera Patel", email: "meera.patel@college.edu", department: "Information Technology", phone: "9876501234", createdAt: "2026-12-02T10:00:00.000Z" },
    { id: "ST-2003", name: "Rohan Verma", email: "rohan.verma@college.edu", department: "Computer Science", phone: "9123456780", createdAt: "2026-12-03T11:00:00.000Z" },
    { id: "ST-2004", name: "Ananya Singh", email: "ananya.singh@college.edu", department: "Electronics", phone: "9988776655", createdAt: "2026-12-04T12:00:00.000Z" }
  ],
  transactions: [
    { id: "TR-3001", bookId: "BK-1001", studentId: "ST-2001", issueDate: "2026-12-11", dueDate: "2026-12-18", returnDate: null, status: "issued", createdAt: "2026-12-11T10:00:00.000Z" },
    { id: "TR-3002", bookId: "BK-1002", studentId: "ST-2002", issueDate: "2026-12-10", dueDate: "2026-12-17", returnDate: null, status: "issued", createdAt: "2026-12-10T11:00:00.000Z" },
    { id: "TR-3003", bookId: "BK-1004", studentId: "ST-2003", issueDate: "2026-12-08", dueDate: "2026-12-15", returnDate: null, status: "issued", createdAt: "2026-12-08T12:00:00.000Z" },
    { id: "TR-3004", bookId: "BK-1004", studentId: "ST-2004", issueDate: "2026-12-06", dueDate: "2026-12-13", returnDate: null, status: "issued", createdAt: "2026-12-06T13:00:00.000Z" },
    { id: "TR-3005", bookId: "BK-1001", studentId: "ST-2004", issueDate: "2026-12-01", dueDate: "2026-12-08", returnDate: "2026-12-07", status: "returned", createdAt: "2026-12-01T14:00:00.000Z" }
  ]
};

let data = loadData();
let activeEditId = null;
let activeModalType = null;

const elements = {
  modal: document.getElementById("formModal"),
  modalTitle: document.getElementById("modalTitle"),
  modalSubtitle: document.getElementById("modalSubtitle"),
  modalBody: document.getElementById("modalBody"),
  sidebar: document.getElementById("sidebar"),
  sidebarBackdrop: document.getElementById("sidebarBackdrop")
};

function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
      return structuredClone(sampleData);
    }
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed.books) || !Array.isArray(parsed.students) || !Array.isArray(parsed.transactions)) {
      throw new Error("Invalid saved data");
    }
    return parsed;
  } catch (error) {
    console.error("Could not load library data:", error);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
    return structuredClone(sampleData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function nextId(prefix, records, start) {
  const numbers = records.map(record => Number(String(record.id).split("-")[1]) || 0);
  return `${prefix}-${Math.max(start - 1, ...numbers) + 1}`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
  })[character]);
}

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function findBook(id) {
  return data.books.find(book => book.id === id);
}

function findStudent(id) {
  return data.students.find(student => student.id === id);
}

function getTransactionStatus(transaction) {
  if (transaction.status === "returned") return "returned";
  return transaction.dueDate < today() ? "overdue" : "issued";
}

function getInitials(name) {
  return name.split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("");
}

function showToast(message, type = "success") {
  const icon = type === "error" ? "fa-circle-exclamation" : "fa-circle-check";
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHTML(message)}</span>`;
  document.getElementById("toastContainer").appendChild(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function openModal(type, title, subtitle, content) {
  activeModalType = type;
  elements.modalTitle.textContent = title;
  elements.modalSubtitle.textContent = subtitle;
  elements.modalBody.innerHTML = content;
  elements.modal.classList.add("open");
  elements.modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  const firstInput = elements.modal.querySelector("input, select");
  if (firstInput) window.setTimeout(() => firstInput.focus(), 80);
}

function closeModal() {
  elements.modal.classList.remove("open");
  elements.modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  activeEditId = null;
  activeModalType = null;
}

function renderAll() {
  renderDashboard();
  renderBooks();
  renderStudents();
  renderTransactions();
  renderCategoryFilter();
}

function renderDashboard() {
  const activeIssues = data.transactions.filter(transaction => transaction.status !== "returned");
  const overdue = activeIssues.filter(transaction => getTransactionStatus(transaction) === "overdue");
  const totalCopies = data.books.reduce((sum, book) => sum + Number(book.quantity), 0);
  const availableCopies = data.books.reduce((sum, book) => sum + Number(book.available), 0);
  const percent = totalCopies ? Math.round((availableCopies / totalCopies) * 100) : 0;

  document.getElementById("totalBooksStat").textContent = totalCopies;
  document.getElementById("availableBooksStat").textContent = availableCopies;
  document.getElementById("issuedBooksStat").textContent = activeIssues.length;
  document.getElementById("totalStudentsStat").textContent = data.students.length;
  document.getElementById("availabilityPercent").textContent = `${percent}%`;
  document.getElementById("legendAvailable").textContent = availableCopies;
  document.getElementById("legendIssued").textContent = activeIssues.length;
  document.getElementById("legendOverdue").textContent = overdue.length;
  document.getElementById("availabilityDonut").style.background =
    `conic-gradient(var(--primary) ${percent}%, #e8edf5 ${percent}% 100%)`;

  const recentBooks = [...data.books].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  document.getElementById("recentBooksTable").innerHTML = recentBooks.length ? recentBooks.map(book => `
    <tr>
      <td><div class="book-cell"><span class="book-cover"><i class="fa-solid fa-book"></i></span><div><strong>${escapeHTML(book.title)}</strong><small>${escapeHTML(book.author)}</small></div></div></td>
      <td>${escapeHTML(book.category)}</td>
      <td><span class="badge ${book.available > 0 ? "available" : "low"}">${book.available} available</span></td>
    </tr>`).join("") : emptyRow("No books added yet.");

  const recentTransactions = [...data.transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  document.getElementById("recentTransactions").innerHTML = recentTransactions.length ? recentTransactions.map(transaction => {
    const book = findBook(transaction.bookId);
    const student = findStudent(transaction.studentId);
    const status = getTransactionStatus(transaction);
    return `<div class="activity-item">
      <span class="activity-icon"><i class="fa-solid ${status === "returned" ? "fa-rotate-left" : "fa-book-open"}"></i></span>
      <div class="activity-copy"><p><strong>${escapeHTML(student?.name || "Unknown student")}</strong> ${status === "returned" ? "returned" : "issued"} <strong>${escapeHTML(book?.title || "Unknown book")}</strong></p><small>${formatDate(status === "returned" ? transaction.returnDate : transaction.issueDate)}</small></div>
    </div>`;
  }).join("") : `<div class="empty-state"><i class="fa-solid fa-arrow-right-arrow-left"></i>No transactions yet.</div>`;
}

function emptyRow(message, columns = 1) {
  return `<tr><td class="empty-state" colspan="${columns}"><i class="fa-regular fa-folder-open"></i>${escapeHTML(message)}</td></tr>`;
}

function renderCategoryFilter() {
  const select = document.getElementById("categoryFilter");
  const current = select.value;
  const categories = [...new Set(data.books.map(book => book.category))].sort();
  select.innerHTML = `<option value="">All categories</option>${categories.map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("")}`;
  select.value = categories.includes(current) ? current : "";
}

function renderBooks() {
  const query = document.getElementById("bookSearch").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const books = data.books.filter(book =>
    (!category || book.category === category) &&
    (!query || [book.title, book.author, book.isbn, book.id].some(value => String(value).toLowerCase().includes(query)))
  ).sort((a, b) => a.title.localeCompare(b.title));

  document.getElementById("booksTable").innerHTML = books.length ? books.map(book => `
    <tr>
      <td><div class="book-cell"><span class="book-cover"><i class="fa-solid fa-book"></i></span><div><strong>${escapeHTML(book.title)}</strong><small>${escapeHTML(book.author)}</small></div></div></td>
      <td>${escapeHTML(book.category)}</td><td>${escapeHTML(book.isbn)}</td><td>${book.quantity}</td>
      <td><span class="badge ${book.available > 0 ? "available" : "low"}">${book.available} available</span></td>
      <td><div class="actions">
        <button class="action-btn" data-view-book="${escapeHTML(book.id)}" title="View details" aria-label="View ${escapeHTML(book.title)}"><i class="fa-solid fa-eye"></i></button>
        <button class="action-btn" data-edit-book="${escapeHTML(book.id)}" title="Edit book" aria-label="Edit ${escapeHTML(book.title)}"><i class="fa-solid fa-pen"></i></button>
        <button class="action-btn delete" data-delete-book="${escapeHTML(book.id)}" title="Delete book" aria-label="Delete ${escapeHTML(book.title)}"><i class="fa-solid fa-trash"></i></button>
      </div></td>
    </tr>`).join("") : emptyRow("No matching books found.", 6);
  document.getElementById("booksCount").textContent = `${books.length} of ${data.books.length} books`;
}

function renderStudents() {
  const query = document.getElementById("studentSearch").value.trim().toLowerCase();
  const students = data.students.filter(student =>
    !query || [student.id, student.name, student.email, student.department, student.phone].some(value => String(value).toLowerCase().includes(query))
  ).sort((a, b) => a.name.localeCompare(b.name));

  document.getElementById("studentsTable").innerHTML = students.length ? students.map(student => `
    <tr>
      <td><div class="student-cell"><span class="student-avatar">${escapeHTML(getInitials(student.name))}</span><div><strong>${escapeHTML(student.name)}</strong><small>${escapeHTML(student.email)}</small></div></div></td>
      <td>${escapeHTML(student.id)}</td><td>${escapeHTML(student.department)}</td><td>${escapeHTML(student.phone)}</td>
      <td><div class="actions">
        <button class="action-btn" data-view-student="${escapeHTML(student.id)}" title="View details" aria-label="View ${escapeHTML(student.name)}"><i class="fa-solid fa-eye"></i></button>
        <button class="action-btn" data-edit-student="${escapeHTML(student.id)}" title="Edit student" aria-label="Edit ${escapeHTML(student.name)}"><i class="fa-solid fa-pen"></i></button>
        <button class="action-btn delete" data-delete-student="${escapeHTML(student.id)}" title="Delete student" aria-label="Delete ${escapeHTML(student.name)}"><i class="fa-solid fa-trash"></i></button>
      </div></td>
    </tr>`).join("") : emptyRow("No matching students found.", 5);
  document.getElementById("studentsCount").textContent = `${students.length} of ${data.students.length} students`;
}

function renderTransactions() {
  const query = document.getElementById("transactionSearch").value.trim().toLowerCase();
  const status = document.getElementById("statusFilter").value;
  const transactions = [...data.transactions].filter(transaction => {
    const book = findBook(transaction.bookId);
    const student = findStudent(transaction.studentId);
    const transactionStatus = getTransactionStatus(transaction);
    return (!status || transactionStatus === status) &&
      (!query || [book?.title, book?.isbn, student?.name, student?.id, transaction.id].some(value => String(value || "").toLowerCase().includes(query)));
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  document.getElementById("transactionsTable").innerHTML = transactions.length ? transactions.map(transaction => {
    const book = findBook(transaction.bookId);
    const student = findStudent(transaction.studentId);
    const transactionStatus = getTransactionStatus(transaction);
    return `<tr>
      <td><div class="book-cell"><span class="book-cover"><i class="fa-solid fa-book"></i></span><div><strong>${escapeHTML(book?.title || "Deleted book")}</strong><small>${escapeHTML(book?.isbn || transaction.bookId)}</small></div></div></td>
      <td><div class="student-cell"><span class="student-avatar">${escapeHTML(getInitials(student?.name || "Unknown"))}</span><div><strong>${escapeHTML(student?.name || "Deleted student")}</strong><small>${escapeHTML(student?.id || transaction.studentId)}</small></div></div></td>
      <td>${formatDate(transaction.issueDate)}</td><td>${formatDate(transaction.dueDate)}</td>
      <td><span class="badge ${transactionStatus}">${transactionStatus.charAt(0).toUpperCase() + transactionStatus.slice(1)}</span></td>
      <td>${transactionStatus === "returned"
        ? `<span class="badge returned">Returned ${formatDate(transaction.returnDate)}</span>`
        : `<button class="btn btn-success" data-return="${escapeHTML(transaction.id)}"><i class="fa-solid fa-rotate-left"></i> Return</button>`}</td>
    </tr>`;
  }).join("") : emptyRow("No matching transactions found.", 6);
  document.getElementById("transactionsCount").textContent = `${transactions.length} of ${data.transactions.length} transactions`;
}

function openBookForm(bookId = null) {
  activeEditId = bookId;
  const book = bookId ? findBook(bookId) : null;
  const title = book ? "Edit Book" : "Add New Book";
  const subtitle = book ? "Update the book information and stock." : "Add a book to your library collection.";
  openModal("book", title, subtitle, `
    <form id="bookForm" novalidate>
      <div class="form-grid">
        <div class="form-group full"><label for="bookTitle">Book Title <span>*</span></label><input id="bookTitle" name="title" maxlength="100" value="${escapeHTML(book?.title || "")}" required><div class="field-error"></div></div>
        <div class="form-group"><label for="bookAuthor">Author <span>*</span></label><input id="bookAuthor" name="author" maxlength="80" value="${escapeHTML(book?.author || "")}" required><div class="field-error"></div></div>
        <div class="form-group"><label for="bookCategory">Category <span>*</span></label><input id="bookCategory" name="category" maxlength="50" list="categorySuggestions" value="${escapeHTML(book?.category || "")}" required><datalist id="categorySuggestions">${[...new Set(data.books.map(item => item.category))].map(category => `<option value="${escapeHTML(category)}"></option>`).join("")}</datalist><div class="field-error"></div></div>
        <div class="form-group"><label for="bookIsbn">ISBN <span>*</span></label><input id="bookIsbn" name="isbn" maxlength="20" value="${escapeHTML(book?.isbn || "")}" required><div class="field-error"></div></div>
        <div class="form-group"><label for="bookQuantity">Quantity <span>*</span></label><input id="bookQuantity" name="quantity" type="number" min="1" max="999" value="${book?.quantity || 1}" required><div class="field-error"></div></div>
        <div class="modal-actions"><button type="button" class="btn btn-secondary" data-close-modal>Cancel</button><button type="submit" class="btn btn-primary">${book ? "Save Changes" : "Add Book"}</button></div>
      </div>
    </form>`);
}

function openStudentForm(studentId = null) {
  activeEditId = studentId;
  const student = studentId ? findStudent(studentId) : null;
  openModal("student", student ? "Edit Student" : "Add Student", student ? "Update member details." : "Register a new library member.", `
    <form id="studentForm" novalidate>
      <div class="form-grid">
        <div class="form-group full"><label for="studentName">Full Name <span>*</span></label><input id="studentName" name="name" maxlength="80" value="${escapeHTML(student?.name || "")}" required><div class="field-error"></div></div>
        <div class="form-group"><label for="studentEmail">Email <span>*</span></label><input id="studentEmail" name="email" type="email" maxlength="100" value="${escapeHTML(student?.email || "")}" required><div class="field-error"></div></div>
        <div class="form-group"><label for="studentDepartment">Department <span>*</span></label><input id="studentDepartment" name="department" maxlength="60" value="${escapeHTML(student?.department || "")}" required><div class="field-error"></div></div>
        <div class="form-group full"><label for="studentPhone">Phone Number <span>*</span></label><input id="studentPhone" name="phone" inputmode="numeric" maxlength="15" value="${escapeHTML(student?.phone || "")}" required><div class="field-error"></div></div>
        <div class="modal-actions"><button type="button" class="btn btn-secondary" data-close-modal>Cancel</button><button type="submit" class="btn btn-primary">${student ? "Save Changes" : "Add Student"}</button></div>
      </div>
    </form>`);
}

function openIssueForm() {
  const availableBooks = data.books.filter(book => book.available > 0);
  if (!data.students.length) {
    showToast("Add a student before issuing a book.", "error");
    navigateTo("students");
    return;
  }
  if (!availableBooks.length) {
    showToast("No books are currently available.", "error");
    return;
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 14);
  openModal("issue", "Issue a Book", "Assign an available copy to a registered student.", `
    <form id="issueForm" novalidate>
      <div class="form-grid">
        <div class="form-group full"><label for="issueStudent">Student <span>*</span></label><select id="issueStudent" name="studentId" required><option value="">Select student</option>${data.students.sort((a,b) => a.name.localeCompare(b.name)).map(student => `<option value="${escapeHTML(student.id)}">${escapeHTML(student.name)} (${escapeHTML(student.id)})</option>`).join("")}</select><div class="field-error"></div></div>
        <div class="form-group full"><label for="issueBook">Available Book <span>*</span></label><select id="issueBook" name="bookId" required><option value="">Select book</option>${availableBooks.map(book => `<option value="${escapeHTML(book.id)}">${escapeHTML(book.title)} — ${book.available} available</option>`).join("")}</select><div class="field-error"></div></div>
        <div class="form-group"><label for="issueDate">Issue Date <span>*</span></label><input id="issueDate" name="issueDate" type="date" value="${today()}" max="${today()}" required><div class="field-error"></div></div>
        <div class="form-group"><label for="dueDate">Due Date <span>*</span></label><input id="dueDate" name="dueDate" type="date" value="${tomorrow.toISOString().slice(0,10)}" required><div class="field-error"></div></div>
        <div class="modal-actions"><button type="button" class="btn btn-secondary" data-close-modal>Cancel</button><button type="submit" class="btn btn-primary"><i class="fa-solid fa-book-open"></i> Issue Book</button></div>
      </div>
    </form>`);
}

function showBookDetails(id) {
  const book = findBook(id);
  if (!book) return;
  const issued = data.transactions.filter(transaction => transaction.bookId === id && transaction.status !== "returned").length;
  openModal("details", "Book Details", "Complete information about this book.", `
    <div class="detail-grid">
      ${detailItem("Title", book.title)}${detailItem("Author", book.author)}
      ${detailItem("Category", book.category)}${detailItem("ISBN", book.isbn)}
      ${detailItem("Total Quantity", book.quantity)}${detailItem("Available Copies", book.available)}
      ${detailItem("Currently Issued", issued)}${detailItem("Book ID", book.id)}
      <div class="detail-actions"><button class="btn btn-secondary" data-close-modal>Close</button><button class="btn btn-primary" data-edit-book="${escapeHTML(book.id)}"><i class="fa-solid fa-pen"></i> Edit Book</button></div>
    </div>`);
}

function showStudentDetails(id) {
  const student = findStudent(id);
  if (!student) return;
  const issued = data.transactions.filter(transaction => transaction.studentId === id && transaction.status !== "returned").length;
  openModal("details", "Student Details", "Member profile and borrowing summary.", `
    <div class="detail-grid">
      ${detailItem("Full Name", student.name)}${detailItem("Student ID", student.id)}
      ${detailItem("Email", student.email)}${detailItem("Department", student.department)}
      ${detailItem("Phone Number", student.phone)}${detailItem("Active Issues", issued)}
      <div class="detail-actions"><button class="btn btn-secondary" data-close-modal>Close</button><button class="btn btn-primary" data-edit-student="${escapeHTML(student.id)}"><i class="fa-solid fa-pen"></i> Edit Student</button></div>
    </div>`);
}

function detailItem(label, value) {
  return `<div class="detail-item"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`;
}

function validateForm(form, rules) {
  let valid = true;
  form.querySelectorAll(".invalid").forEach(field => field.classList.remove("invalid"));
  form.querySelectorAll(".field-error").forEach(error => error.textContent = "");
  for (const [name, rule] of Object.entries(rules)) {
    const field = form.elements[name];
    const value = field.value.trim();
    let message = "";
    if (!value) message = "This field is required.";
    else if (rule.test && !rule.test.test(value)) message = rule.message;
    else if (rule.validate && !rule.validate(value)) message = rule.message;
    if (message) {
      valid = false;
      field.classList.add("invalid");
      field.parentElement.querySelector(".field-error").textContent = message;
    }
  }
  return valid;
}

function submitBookForm(form) {
  const valid = validateForm(form, {
    title: { validate: value => value.length >= 2, message: "Enter at least 2 characters." },
    author: { validate: value => value.length >= 2, message: "Enter at least 2 characters." },
    category: { validate: value => value.length >= 2, message: "Enter at least 2 characters." },
    isbn: { validate: value => /^[0-9Xx-]{10,20}$/.test(value), message: "Enter a valid ISBN (10–20 characters)." },
    quantity: { validate: value => Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 999, message: "Enter a whole number from 1 to 999." }
  });
  if (!valid) return;

  const values = Object.fromEntries(new FormData(form).entries());
  const duplicate = data.books.find(book => book.isbn.replace(/[-\s]/g,"").toLowerCase() === values.isbn.replace(/[-\s]/g,"").toLowerCase() && book.id !== activeEditId);
  if (duplicate) {
    showToast("A book with this ISBN already exists.", "error");
    form.elements.isbn.classList.add("invalid");
    form.elements.isbn.parentElement.querySelector(".field-error").textContent = "ISBN must be unique.";
    return;
  }

  if (activeEditId) {
    const book = findBook(activeEditId);
    const issuedCopies = book.quantity - book.available;
    const quantity = Number(values.quantity);
    if (quantity < issuedCopies) {
      showToast(`Quantity cannot be lower than ${issuedCopies} currently issued copies.`, "error");
      form.elements.quantity.classList.add("invalid");
      form.elements.quantity.parentElement.querySelector(".field-error").textContent = `Minimum quantity is ${issuedCopies}.`;
      return;
    }
    Object.assign(book, { title: values.title.trim(), author: values.author.trim(), category: values.category.trim(), isbn: values.isbn.trim(), quantity, available: quantity - issuedCopies });
    showToast("Book details updated successfully.");
  } else {
    data.books.push({
      id: nextId("BK", data.books, 1001), title: values.title.trim(), author: values.author.trim(),
      category: values.category.trim(), isbn: values.isbn.trim(), quantity: Number(values.quantity),
      available: Number(values.quantity), createdAt: new Date().toISOString()
    });
    showToast("New book added successfully.");
  }
  saveData();
  closeModal();
  renderAll();
}

function submitStudentForm(form) {
  const valid = validateForm(form, {
    name: { validate: value => value.length >= 2, message: "Enter at least 2 characters." },
    email: { test: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." },
    department: { validate: value => value.length >= 2, message: "Enter a department." },
    phone: { test: /^[0-9]{10,15}$/, message: "Enter 10–15 digits." }
  });
  if (!valid) return;

  const values = Object.fromEntries(new FormData(form).entries());
  const duplicate = data.students.find(student => student.email.toLowerCase() === values.email.trim().toLowerCase() && student.id !== activeEditId);
  if (duplicate) {
    showToast("A student with this email already exists.", "error");
    form.elements.email.classList.add("invalid");
    form.elements.email.parentElement.querySelector(".field-error").textContent = "Email must be unique.";
    return;
  }

  if (activeEditId) {
    Object.assign(findStudent(activeEditId), { name: values.name.trim(), email: values.email.trim(), department: values.department.trim(), phone: values.phone.trim() });
    showToast("Student details updated successfully.");
  } else {
    data.students.push({
      id: nextId("ST", data.students, 2001), name: values.name.trim(), email: values.email.trim(),
      department: values.department.trim(), phone: values.phone.trim(), createdAt: new Date().toISOString()
    });
    showToast("Student added successfully.");
  }
  saveData();
  closeModal();
  renderAll();
}

function submitIssueForm(form) {
  const valid = validateForm(form, {
    studentId: { validate: value => Boolean(findStudent(value)), message: "Select a student." },
    bookId: { validate: value => Boolean(findBook(value)), message: "Select a book." },
    issueDate: { validate: value => value <= today(), message: "Issue date cannot be in the future." },
    dueDate: { validate: value => value > form.elements.issueDate.value, message: "Due date must be after the issue date." }
  });
  if (!valid) return;

  const values = Object.fromEntries(new FormData(form).entries());
  const book = findBook(values.bookId);
  if (!book || book.available < 1) {
    showToast("This book is no longer available.", "error");
    return;
  }
  data.transactions.push({
    id: nextId("TR", data.transactions, 3001), bookId: values.bookId, studentId: values.studentId,
    issueDate: values.issueDate, dueDate: values.dueDate, returnDate: null,
    status: "issued", createdAt: new Date().toISOString()
  });
  book.available -= 1;
  saveData();
  closeModal();
  renderAll();
  showToast("Book issued successfully.");
}

function deleteBook(id) {
  const book = findBook(id);
  if (!book) return;
  const active = data.transactions.some(transaction => transaction.bookId === id && transaction.status !== "returned");
  if (active) {
    showToast("Cannot delete a book with active issues.", "error");
    return;
  }
  if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
  data.books = data.books.filter(item => item.id !== id);
  saveData();
  renderAll();
  showToast("Book deleted successfully.");
}

function deleteStudent(id) {
  const student = findStudent(id);
  if (!student) return;
  const active = data.transactions.some(transaction => transaction.studentId === id && transaction.status !== "returned");
  if (active) {
    showToast("Cannot delete a student with active book issues.", "error");
    return;
  }
  if (!window.confirm(`Delete "${student.name}"? This cannot be undone.`)) return;
  data.students = data.students.filter(item => item.id !== id);
  saveData();
  renderAll();
  showToast("Student deleted successfully.");
}

function returnBook(id) {
  const transaction = data.transactions.find(item => item.id === id);
  if (!transaction || transaction.status === "returned") return;
  if (!window.confirm("Confirm that this book has been returned?")) return;
  const book = findBook(transaction.bookId);
  transaction.status = "returned";
  transaction.returnDate = today();
  if (book) book.available = Math.min(book.quantity, book.available + 1);
  saveData();
  renderAll();
  showToast("Book returned successfully.");
}

function navigateTo(section) {
  document.querySelectorAll(".page-section").forEach(page => page.classList.toggle("active", page.id === section));
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item.dataset.section === section));
  const titles = {
    dashboard: ["Dashboard", "Overview of your library activity"],
    books: ["Books", "Manage your library collection"],
    students: ["Students", "Manage registered library members"],
    transactions: ["Transactions", "Issue and return history"]
  };
  document.getElementById("pageTitle").textContent = titles[section][0];
  document.getElementById("pageSubtitle").textContent = titles[section][1];
  closeSidebar();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeSidebar() {
  elements.sidebar.classList.remove("open");
  elements.sidebarBackdrop.classList.remove("open");
}

document.addEventListener("click", event => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.section) navigateTo(target.dataset.section);
  if (target.dataset.nav) navigateTo(target.dataset.nav);
  if (target.dataset.action === "openBook") openBookForm();
  if (target.dataset.action === "openStudent") openStudentForm();
  if (target.dataset.action === "openIssue") openIssueForm();
  if (target.dataset.closeModal !== undefined) closeModal();
  if (target.dataset.editBook) {
    const id = target.dataset.editBook;
    closeModal();
    openBookForm(id);
  }
  if (target.dataset.editStudent) {
    const id = target.dataset.editStudent;
    closeModal();
    openStudentForm(id);
  }
  if (target.dataset.viewBook) showBookDetails(target.dataset.viewBook);
  if (target.dataset.viewStudent) showStudentDetails(target.dataset.viewStudent);
  if (target.dataset.deleteBook) deleteBook(target.dataset.deleteBook);
  if (target.dataset.deleteStudent) deleteStudent(target.dataset.deleteStudent);
  if (target.dataset.return) returnBook(target.dataset.return);
});

document.addEventListener("submit", event => {
  if (event.target.id === "bookForm") {
    event.preventDefault();
    submitBookForm(event.target);
  }
  if (event.target.id === "studentForm") {
    event.preventDefault();
    submitStudentForm(event.target);
  }
  if (event.target.id === "issueForm") {
    event.preventDefault();
    submitIssueForm(event.target);
  }
});

document.getElementById("bookSearch").addEventListener("input", renderBooks);
document.getElementById("categoryFilter").addEventListener("change", renderBooks);
document.getElementById("studentSearch").addEventListener("input", renderStudents);
document.getElementById("transactionSearch").addEventListener("input", renderTransactions);
document.getElementById("statusFilter").addEventListener("change", renderTransactions);
document.getElementById("menuBtn").addEventListener("click", () => {
  elements.sidebar.classList.add("open");
  elements.sidebarBackdrop.classList.add("open");
});
elements.sidebarBackdrop.addEventListener("click", closeSidebar);
document.getElementById("profileBtn").addEventListener("click", () => showToast("You are signed in as Library Admin."));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
    closeSidebar();
  }
});

document.getElementById("currentDate").textContent = new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "2-digit", month: "short", year: "numeric"
}).format(new Date());

renderAll();
