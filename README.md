# 💰 ExpenseIQ - Smart Expense Tracker

A full-stack expense tracking web application built with React, Node.js, Express, and MongoDB.

## 🌐 Live Demo
[Click here to view live demo](#) <!-- Add your Vercel link here -->

## 📸 Screenshots
<!-- Add screenshots here after deployment -->

---

## ✨ Features

- ➕ Add income and expense transactions
- 📊 Real-time balance, income and expense calculation
- 🥧 Interactive pie chart showing spending by category
- 🗂️ Filter transactions by All / Income / Expense
- 🗑️ Delete any transaction
- 📱 Fully responsive design (mobile, tablet, desktop)
- 💾 Data stored in MongoDB Atlas cloud database

---

## 🔧 Tech Stack

### Frontend
- React.js (Vite)
- Recharts (pie chart)
- Axios (API calls)
- CSS (responsive design)

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose ODM

---

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB Atlas account

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/YOUR-USERNAME/expense-tracker.git
cd expense-tracker
```

2. **Setup Backend**
```bash
cd backend
npm install
```

Add your MongoDB URL in `server.js`:
```js
mongoose.connect("your-mongodb-url")
```

Run backend:
```bash
node server.js
```

3. **Setup Frontend**
```bash
cd ..
npm install
npm run dev
```

4. Open `http://localhost:5173` in your browser

---

## 📁 Project Structure

```
expense-tracker/
├── backend/
│   ├── package.json
│   └── server.js        # Express server + MongoDB
└── src/
    └── App.jsx          # React frontend
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | Get all transactions |
| POST | `/api/transactions` | Add new transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |

---

## 👨‍💻 Author

**Prajwal Kawtherkar**
- GitHub: [@YOUR-USERNAME](https://github.com/YOUR-USERNAME)

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).