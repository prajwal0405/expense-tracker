import { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const API = "http://localhost:5000/api";

const CATEGORIES = {
  expense: ["🍔 Food", "🚗 Transport", "🎮 Entertainment", "🛍️ Shopping", "💊 Health", "📚 Education", "🏠 Rent", "⚡ Bills"],
  income: ["💼 Salary", "💻 Freelance", "📈 Investment", "🎁 Gift", "🏦 Business", "Other"],
};

const COLORS = ["#a78bfa", "#60a5fa", "#34d399", "#f59e0b", "#f87171", "#e879f9", "#38bdf8", "#4ade80"];

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ title: "", amount: "", type: "expense", category: "", date: new Date().toISOString().split("T")[0] });
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchTransactions(); }, []);

  const fetchTransactions = async () => {
    const res = await axios.get(`${API}/transactions`);
    setTransactions(res.data);
  };

  const addTransaction = async () => {
    if (!form.title || !form.amount || !form.category) return;
    setLoading(true);
    try {
      await axios.post(`${API}/transactions`, { ...form, amount: parseFloat(form.amount) });
      setForm({ title: "", amount: "", type: "expense", category: "", date: new Date().toISOString().split("T")[0] });
      setShowForm(false);
      fetchTransactions();
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const deleteTransaction = async (id) => {
    await axios.delete(`${API}/transactions/${id}`);
    fetchTransactions();
  };

  const totalIncome = transactions.filter(t => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const filtered = filter === "all" ? transactions : transactions.filter(t => t.type === filter);

  const pieData = Object.entries(
    transactions.filter(t => t.type === "expense").reduce((acc, t) => {
      const cat = t.category.split(" ").slice(1).join(" ") || t.category;
      acc[cat] = (acc[cat] || 0) + t.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #050508; font-family: 'Outfit', sans-serif; color: #fff; min-height: 100vh; }

        .app { min-height: 100vh; background: #050508;
          background-image: radial-gradient(ellipse at 20% 0%, #0f0a2e 0%, transparent 50%),
                            radial-gradient(ellipse at 80% 100%, #0a1628 0%, transparent 50%); }

        .navbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 18px 5%; border-bottom: 1px solid rgba(255,255,255,0.05);
          background: rgba(5,5,8,0.8); backdrop-filter: blur(20px);
          position: sticky; top: 0; z-index: 100;
        }
        .nav-logo {
          font-size: 22px; font-weight: 800; letter-spacing: -0.5px;
          background: linear-gradient(135deg, #a78bfa, #60a5fa);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .add-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 22px; border-radius: 30px; border: none;
          background: linear-gradient(135deg, #a78bfa, #60a5fa);
          color: #fff; font-weight: 700; cursor: pointer;
          font-size: 14px; font-family: inherit;
          box-shadow: 0 4px 20px rgba(167,139,250,0.3);
          transition: all 0.2s;
        }
        .add-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 28px rgba(167,139,250,0.4); }

        .container { max-width: 700px; margin: 0 auto; padding: 32px 5%; }

        /* Stats */
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 28px; max-width: 700px; margin-left: auto; margin-right: auto; }
        .stat-card {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; padding: 24px; position: relative; overflow: hidden;
          transition: all 0.3s;
        }
        .stat-card:hover { border-color: rgba(255,255,255,0.12); transform: translateY(-2px); }
        .stat-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
        }
        .stat-card.balance::before { background: linear-gradient(90deg, #a78bfa, #60a5fa); }
        .stat-card.income::before { background: linear-gradient(90deg, #34d399, #059669); }
        .stat-card.expense::before { background: linear-gradient(90deg, #f87171, #ef4444); }
        .stat-label { font-size: 12px; color: #555; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; margin-bottom: 10px; }
        .stat-amount { font-size: clamp(22px, 3vw, 30px); font-weight: 800; letter-spacing: -1px; }
        .stat-amount.balance { background: linear-gradient(135deg, #a78bfa, #60a5fa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .stat-amount.income { color: #34d399; }
        .stat-amount.expense { color: #f87171; }
        .stat-icon { position: absolute; right: 20px; top: 20px; font-size: 28px; opacity: 0.3; }

        /* Main grid */
        .main-grid { display: grid; grid-template-columns: 1fr; gap: 20px; max-width: 700px; margin: 0 auto; }

        /* Transactions */
        .transactions-card {
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; overflow: hidden;
        }
        .card-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 20px 22px; border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .card-title { font-size: 15px; font-weight: 700; color: #fff; }
        .filter-tabs { display: flex; gap: 6px; }
        .filter-tab {
          padding: 5px 14px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.1);
          background: transparent; color: #666; cursor: pointer; font-size: 12px;
          font-family: inherit; font-weight: 600; transition: all 0.2s;
        }
        .filter-tab.active { background: rgba(167,139,250,0.15); border-color: #a78bfa; color: #a78bfa; }

        .tx-list { max-height: 480px; overflow-y: auto; }
        .tx-list::-webkit-scrollbar { width: 4px; }
        .tx-list::-webkit-scrollbar-thumb { background: #222; border-radius: 4px; }

        .tx-item {
          display: flex; align-items: center; gap: 14px;
          padding: 16px 22px; border-bottom: 1px solid rgba(255,255,255,0.04);
          transition: background 0.2s; animation: slideIn 0.3s ease;
        }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: translateX(0); } }
        .tx-item:hover { background: rgba(255,255,255,0.02); }
        .tx-icon {
          width: 42px; height: 42px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center; font-size: 18px;
          flex-shrink: 0;
        }
        .tx-info { flex: 1; min-width: 0; }
        .tx-title { font-size: 14px; font-weight: 600; color: #e0e0e0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .tx-meta { font-size: 11px; color: #444; margin-top: 2px; }
        .tx-amount { font-size: 15px; font-weight: 700; }
        .tx-amount.income { color: #34d399; }
        .tx-amount.expense { color: #f87171; }
        .del-btn {
          background: transparent; border: none; color: #333; cursor: pointer;
          font-size: 14px; padding: 6px; border-radius: 8px; transition: all 0.2s;
        }
        .del-btn:hover { color: #f87171; background: rgba(248,113,113,0.1); }

        .empty { text-align: center; padding: 50px 20px; color: #333; }
        .empty-icon { font-size: 40px; margin-bottom: 12px; }

        /* Chart */
        .chart-card {
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; padding: 22px;
        }
        .chart-title { font-size: 15px; font-weight: 700; margin-bottom: 20px; }
        .legend { margin-top: 16px; display: flex; flex-direction: column; gap: 8px; }
        .legend-item { display: flex; align-items: center; gap: 8px; font-size: 12px; color: #aaa; }
        .legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

        /* Modal */
        .modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.7);
          backdrop-filter: blur(8px); z-index: 200;
          display: flex; align-items: center; justify-content: center; padding: 20px;
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .modal {
          background: #0e0e18; border: 1px solid rgba(255,255,255,0.1);
          border-radius: 24px; padding: 32px; width: 100%; max-width: 440px;
          animation: slideUp 0.3s ease;
        }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .modal-title { font-size: 20px; font-weight: 800; margin-bottom: 24px; }
        .modal-form { display: flex; flex-direction: column; gap: 14px; }
        .type-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .type-btn {
          padding: 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.1);
          background: transparent; color: #666; cursor: pointer;
          font-size: 14px; font-weight: 700; font-family: inherit; transition: all 0.2s;
        }
        .type-btn.active.expense { background: rgba(248,113,113,0.15); border-color: #f87171; color: #f87171; }
        .type-btn.active.income { background: rgba(52,211,153,0.15); border-color: #34d399; color: #34d399; }
        .modal-input, .modal-select {
          padding: 13px 16px; border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.05); color: #fff;
          font-size: 14px; font-family: inherit; outline: none; width: 100%;
          transition: border-color 0.2s;
        }
        .modal-input:focus, .modal-select:focus { border-color: #a78bfa; }
        .modal-input::placeholder { color: #444; }
        .modal-select option { background: #0e0e18; }
        .modal-actions { display: flex; gap: 10px; margin-top: 6px; }
        .cancel-btn {
          flex: 1; padding: 13px; border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.1); background: transparent;
          color: #666; cursor: pointer; font-size: 14px; font-family: inherit; font-weight: 600;
          transition: all 0.2s;
        }
        .cancel-btn:hover { border-color: rgba(255,255,255,0.2); color: #fff; }
        .submit-btn {
          flex: 2; padding: 13px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #a78bfa, #60a5fa);
          color: #fff; font-size: 14px; font-family: inherit; font-weight: 700;
          cursor: pointer; transition: all 0.2s;
        }
        .submit-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .submit-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: 1fr; }
          .main-grid { grid-template-columns: 1fr; }
          .container { padding: 20px 14px; }
        }
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: 1fr 1fr; }
          .stats-grid .stat-card:first-child { grid-column: span 2; }
        }
      `}</style>

      <div className="app">
        {/* Navbar */}
        <div className="navbar">
          <div className="nav-logo">💰 ExpenseIQ</div>
          <button className="add-btn" onClick={() => setShowForm(true)}>+ Add Transaction</button>
        </div>

        <div className="container">
          {/* Stats */}
          <div className="stats-grid">
            <div className="stat-card balance">
              <div className="stat-label">Total Balance</div>
              <div className={`stat-amount balance`}>₹{balance.toLocaleString()}</div>
              <div className="stat-icon">💎</div>
            </div>
            <div className="stat-card income">
              <div className="stat-label">Total Income</div>
              <div className="stat-amount income">₹{totalIncome.toLocaleString()}</div>
              <div className="stat-icon">📈</div>
            </div>
            <div className="stat-card expense">
              <div className="stat-label">Total Expenses</div>
              <div className="stat-amount expense">₹{totalExpense.toLocaleString()}</div>
              <div className="stat-icon">📉</div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="main-grid">
            {/* Transactions */}
            <div className="transactions-card">
              <div className="card-header">
                <div className="card-title">Transactions</div>
                <div className="filter-tabs">
                  {["all", "income", "expense"].map(f => (
                    <button key={f} className={`filter-tab ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="tx-list">
                {filtered.length === 0 ? (
                  <div className="empty">
                    <div className="empty-icon">💸</div>
                    <div>No transactions yet!</div>
                  </div>
                ) : filtered.map((tx) => (
                  <div key={tx._id} className="tx-item">
                    <div className="tx-icon" style={{ background: tx.type === "income" ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)" }}>
                      {tx.category.split(" ")[0]}
                    </div>
                    <div className="tx-info">
                      <div className="tx-title">{tx.title}</div>
                      <div className="tx-meta">{tx.category.split(" ").slice(1).join(" ")} • {new Date(tx.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div>
                    </div>
                    <div className={`tx-amount ${tx.type}`}>
                      {tx.type === "income" ? "+" : "-"}₹{tx.amount.toLocaleString()}
                    </div>
                    <button className="del-btn" onClick={() => deleteTransaction(tx._id)}>✕</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart */}
            <div className="chart-card">
              <div className="chart-title">Spending by Category</div>
              {pieData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ background: "#0e0e18", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, color: "#fff" }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="legend">
                    {pieData.map((item, i) => (
                      <div key={i} className="legend-item">
                        <div className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                        <span>{item.name}</span>
                        <span style={{ marginLeft: "auto", color: "#fff", fontWeight: 600 }}>₹{item.value.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty">
                  <div className="empty-icon">🥧</div>
                  <div>Add expenses to see chart</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal */}
        {showForm && (
          <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
            <div className="modal">
              <div className="modal-title">Add Transaction</div>
              <div className="modal-form">
                <div className="type-toggle">
                  <button className={`type-btn ${form.type === "expense" ? "active expense" : ""}`} onClick={() => setForm({ ...form, type: "expense", category: "" })}>
                    📉 Expense
                  </button>
                  <button className={`type-btn ${form.type === "income" ? "active income" : ""}`} onClick={() => setForm({ ...form, type: "income", category: "" })}>
                    📈 Income
                  </button>
                </div>
                <input className="modal-input" placeholder="Title (e.g. Lunch, Salary)" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })} />
                <input className="modal-input" placeholder="Amount (₹)" type="number" value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                <select className="modal-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select Category</option>
                  {CATEGORIES[form.type].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input className="modal-input" type="date" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
                <div className="modal-actions">
                  <button className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                  <button className="submit-btn" onClick={addTransaction} disabled={loading}>
                    {loading ? "Adding..." : "Add Transaction"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}