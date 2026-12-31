<div align="center">

# NoteX Diary & Expense Tracker

**A quiet, private space to write your thoughts and track your finances on pages that feel real.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-notex--virid.vercel.app-3b2f2f?style=for-the-badge&logo=vercel&logoColor=white)](https://notex-virid.vercel.app/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Express.js](https://img.shields.io/badge/Express.js-Backend-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)

[View Live Site](https://notex-virid.vercel.app/)

</div>

---

## Features

### Personal Journal (NoteX Diary)
- **Themed Writing Pages:** Create, edit, and delete notes with customizable parchment/journal themes.
- **Private & Authenticated:** Every note is securely linked to your personal account using JWT authentication and `bcryptjs` password hashing.

### Expense Tracker & Ledger
- **Date-Wise Grouping:** Log income and expenses categorized across *Food, Travel, Bills, Shopping, Health, Education,* and *Other*.
- **Cloud-Synced Monthly Budget:** Set a personal monthly budget goal stored per user in MongoDB—synced across every device with a live color-coded progress bar.
- **Yearly Summary & Category Breakdown:** View total spent, income, net balance, and visual category bars for any selected year.
- **Search & Filter:** Quickly find entries by title, note, month, year, or category.
- **Clean CSV Export:** Export your filtered ledger to a spreadsheet-friendly CSV file with formatted dates (`DD MMM YYYY`).

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React, Vite, Custom Vanilla CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Mongoose) |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs |
| **Deployment** | Vercel (Multi-service `vercel.json` configuration) |

---

## How to Get the Project (Clone or Extract)

Choose whichever method is easier for you:

### Option A: Clone with Git (Recommended)
1. Make sure **Git** is installed on your computer.
2. Open your terminal (or VS Code Terminal) and run:
   ```bash
   git clone https://github.com/ugp175-spec/note_x.git
   cd note_x
   ```
3. Open the folder in VS Code:
   ```bash
   code .
   ```

### Option B: Download & Extract ZIP (No Git Required)
1. Go to the repository: [https://github.com/ugp175-spec/note_x](https://github.com/ugp175-spec/note_x)
2. Click the green **`<> Code`** button at the top right of the file list.
3. Select **Download ZIP**.
4. Right-click the downloaded `note_x-main.zip` file:
   - **Windows:** Click **Extract All...** → choose a destination folder → click **Extract**.
   - **Mac:** Double-click the `.zip` file to extract it automatically.
5. Open **VS Code**, click **File → Open Folder...**, and select the extracted **`note_x-main`** folder.

---

## Local Setup & Run Guide

### 1. Set Up the Backend
Open a terminal inside the project folder and run:
```bash
cd backend
npm install
```
Create a new file named **`.env`** inside the `backend/` folder and add your keys:
```env
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```
Start the backend server:
```bash
node server.js
```
You should see `Server is running on port 5000` and `mongo connected successfully`.

### 2. Set Up the Frontend
Open a **second terminal** from the project root folder and run:
```bash
cd frontend
npm install
npm run dev
```
Open the local link printed in the terminal (usually `http://localhost:5173`) in your browser.

---

## Project Structure

```text
note_x/
├── backend/
│   ├── server.js          # Express API, MongoDB cached connection, auth & CRUD routes
│   ├── package.json
│   └── .env               # Local environment variables (not committed)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ExpenseTracker.jsx
│   │   │   └── ExpenseTracker.css
│   │   └── services/
│   │       └── api.js     # Centralized fetch wrapper for backend API
│   ├── index.html
│   └── package.json
├── vercel.json            # Vercel multi-service routing config
└── README.md
```

---

## API Reference

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | Check server status | No |
| `POST` | `/api/auth/register` | Register a new user account | No |
| `POST` | `/api/auth/login` | Log in and receive a JWT token | No |
| `GET` | `/api/notes` | Get all notes for the logged-in user | Yes |
| `POST` | `/api/notes` | Create a new note | Yes |
| `PUT` | `/api/notes/:id` | Update an existing note | Yes |
| `DELETE` | `/api/notes/:id` | Delete a note | Yes |
| `GET` | `/api/expenses` | Get expenses (supports `month`, `year`, `category`, `type`) | Yes |
| `GET` | `/api/expenses/summary` | Get yearly totals, monthly breakdown & category stats | Yes |
| `POST` | `/api/expenses` | Add a new expense or income entry | Yes |
| `PUT` | `/api/expenses/:id` | Update an expense or income entry | Yes |
| `DELETE` | `/api/expenses/:id` | Delete an expense or income entry | Yes |
| `GET` | `/api/user/budget` | Fetch user's saved monthly budget goal | Yes |
| `PUT` | `/api/user/budget` | Update user's monthly budget goal | Yes |

---

## Deployment

This project is deployed on **Vercel** using a multi-service `vercel.json` setup that routes `/api/*` requests to the Express serverless backend and serves the built Vite frontend from the same domain.

- **Live URL:** [https://notex-virid.vercel.app/](https://notex-virid.vercel.app/)
- **Environment Variables on Vercel:** `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`
- **Auto-Deploy:** Every `git push` to the `main` branch automatically triggers a new deployment on Vercel.

---

<div align="center">

Made by **Utsav Prajapati**

</div>