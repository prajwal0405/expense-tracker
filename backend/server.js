const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb+srv://kawthekarprajwal00_db_user:rIqXOWZKhcGikWhb@cluster0.aqscsfq.mongodb.net/?appName=Cluster0") // 🔑 paste your MongoDB URL
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ Error:", err));

const TransactionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["income", "expense"], required: true },
  category: { type: String, required: true },
  date: { type: Date, default: Date.now },
}, { timestamps: true });

const Transaction = mongoose.model("Transaction", TransactionSchema);

// Get all transactions
app.get("/api/transactions", async (req, res) => {
  try {
    const transactions = await Transaction.find().sort({ date: -1 });
    res.json(transactions);
  } catch { res.status(500).json({ error: "Server error" }); }
});

// Add transaction
app.post("/api/transactions", async (req, res) => {
  try {
    const transaction = await Transaction.create(req.body);
    res.json(transaction);
  } catch { res.status(500).json({ error: "Server error" }); }
});

// Delete transaction
app.delete("/api/transactions/:id", async (req, res) => {
  try {
    await Transaction.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch { res.status(500).json({ error: "Server error" }); }
});

app.listen(5000, () => console.log("✅ Server running on http://localhost:5000"));