# 📚 LibraryHub - Library Management System

**LibraryHub** is a modern, lightweight, and responsive web application designed to manage library operations, including book inventory, member registration, and circulation tracking. 

Built with a focus on speed and user experience, it utilizes **LocalStorage** for data persistence, making it a "serverless" frontend application perfect for local ICT support environments.

---

## ✨ Key Features

* **📊 Interactive Dashboard:** Real-time statistics on total books, registered members, and active loans.
* **📖 Book Cataloging:** Add, delete, and track book availability (Total vs. Available stock).
* **👥 Member Management:** Register patrons with unique Card IDs and track their departments.
* **🔄 Circulation System:** Issue books with automated due-date suggestions (14-day policy) and process returns with one click.
* **🔍 Smart Search:** Instant filtering across all tables by name, ISBN, or ID.
* **📱 Fully Responsive:** Optimized for both desktop and mobile devices using CSS Media Queries.

---

## 🛠️ Tech Stack

* **HTML5:** Structured semantic markup.
* **CSS3:** Custom styling with CSS Variables and Flexbox/Grid.
* **JavaScript (ES6):** Vanilla JS for DOM manipulation and logic.
* **LocalStorage:** Browser-based data storage (No database setup required).
* **Icons8:** System iconography.

---

## 🚀 Getting Started

Follow these steps to get the project running on your local machine:

1.  **Download the Project:**
    Clone this repository or download the ZIP file and extract it.

2.  **Folder Structure:**
    Ensure your files are organized as follows:
    ```text
    /LibraryHub
    ├── index.html          # Dashboard
    ├── books.html          # Book Management
    ├── members.html        # Member Registration
    ├── transactions.html    # Issue/Return Books
    ├── style.css           # Global Styles
    └── script.js           # Application Logic
    ```

3.  **Run the App:**
    Simply open `index.html` in any modern web browser (Chrome, Firefox, Edge).

---

## 📖 How to Use

1.  **Dashboard:** View your overall library health at a glance.
2.  **Add Members:** Go to the Members page to register yourself or a student.
3.  **Populate Books:** Add books to the inventory. Note that the "Available" count will decrease as books are issued.
4.  **Transactions:** To issue a book, start typing a name or ISBN. The system will provide suggestions based on your existing data.

---

## 🛠️ Future Roadmap

- [ ] Transition from LocalStorage to **SQLite with Node.js**.
- [ ] Implement a **Fines/Penalty** calculation system for late returns.
- [ ] Add User Authentication for Admin login.
- [ ] Export reports to PDF/CSV.

---

## 👤 Author

**Mercy Nyokabi Mungai** *ICT Support Professional & Full-Stack Developer*