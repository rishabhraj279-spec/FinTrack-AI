
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  ChartNoAxesCombined,
  Target,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  IndianRupee,
  Menu,
  X,
} from "lucide-react";

import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
  
import "./App.css";



const transactions = [
  { name: "Salary", category: "Income", date: "Today", amount: 45000, type: "income" },
  { name: "Grocery Shopping", category: "Food", date: "Today", amount: 1850, type: "expense" },
  { name: "Netflix Subscription", category: "Entertainment", date: "Yesterday", amount: 649, type: "expense" },
  { name: "Freelance Project", category: "Income", date: "Yesterday", amount: 5000, type: "income" },
];

function App() {
  const [showSearch, setShowSearch] = useState(false);
const [showNotifications, setShowNotifications] = useState(false);
const [searchTerm, setSearchTerm] = useState("");
  useEffect(() => {
    fetch("https://fintrack-ai-jyeo.onrender.com/health")
      .then((response) => response.json())
      .then((data) => {
        console.log("Backend connected:", data);
      })
      .catch((error) => {
        console.error("Backend connection failed:", error);
      });
  }, []);
  useEffect(() => {
  fetch("https://fintrack-ai-jyeo.onrender.com/transactions")
    .then((response) => response.json())
    .then((data) => {
      setTransactionList(data);
    })
    .catch((error) => {
      console.error("Failed to load transactions:", error);
    });
}, []);
  const [activePage, setActivePage] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem("fintrack-dark-mode") === "true";
});
const [currency, setCurrency] = useState(() => {
  return localStorage.getItem("fintrack-currency") || "INR";
});
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
  localStorage.setItem("fintrack-dark-mode", darkMode);
}, [darkMode]);
useEffect(() => {
  localStorage.setItem("fintrack-currency", currency);
}, [currency]);
  const [transactionList, setTransactionList] = useState([]);

const chartData = (() => {
  const today = new Date();
  const months = [];

  // Prepare the last 6 months
  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - i,
      1
    );

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    months.push({
      key,
      month: date.toLocaleString("en-US", {
        month: "short"
      }),
      income: 0,
      expenses: 0
    });
  }

  // Calculate totals from actual transactions
  transactionList.forEach((transaction) => {
    if (!transaction.date || !transaction.amount) return;

    const date = new Date(`${transaction.date}T00:00:00`);

    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}`;

    const monthData = months.find((m) => m.key === key);

    if (!monthData) return;

    const amount = Number(transaction.amount);

    if (transaction.type === "income") {
      monthData.income += amount;
    } else if (transaction.type === "expense") {
      monthData.expenses += amount;
    }
  });

  return months;
})();

  const transactionsList = transactionList;
  const totalIncome = transactionList
  .filter((item) => item.type === "income")
  .reduce((total, item) => total + Number(item.amount), 0);

const totalExpenses = transactionList
  .filter((item) => item.type === "expense")
  .reduce((total, item) => total + Number(item.amount), 0);

const totalBalance = totalIncome - totalExpenses;

const totalSavings = totalIncome - totalExpenses;

const monthlyChartData = Object.values(
  transactionList.reduce((result, transaction) => {
    if (!transaction.date) return result;

    const month = transaction.date.slice(0, 7);

    if (!result[month]) {
      result[month] = {
        month,
        income: 0,
        expenses: 0,
      };
    }

    if (transaction.type === "income") {
      result[month].income += Number(transaction.amount);
    } else if (transaction.type === "expense") {
      result[month].expenses += Number(transaction.amount);
    }

    return result;
  }, {})
).sort((a, b) => a.month.localeCompare(b.month));
  
const monthlyBudget = 30000;

const budgetCategories = [
  { name: "Food", limit: 10000 },
  { name: "Shopping", limit: 8000 },
  { name: "Trans-port", limit: 5000 },
  { name: "Entertainment", limit: 7000 },
];

const currentMonth = new Date().toISOString().slice(0, 7);

const getCategorySpent = (category) => {
  return transactionList
    .filter(
      (item) =>
        item.type === "expense" &&
        item.category.replace(/-/g, "").toLowerCase() ===
category.replace(/-/g, "").toLowerCase() &&
        item.date.startsWith(currentMonth)
    )
    .reduce((total, item) => total + Number(item.amount), 0);
};

const totalMonthlySpent = budgetCategories.reduce(
  (total, category) => total + getCategorySpent(category.name),
  0
);
const highestSpendingCategory = budgetCategories
  .map((category) => ({
    name: category.name,
    spent: getCategorySpent(category.name),
  }))
  .sort((a, b) => b.spent - a.spent)[0];

const remainingBudget = monthlyBudget - totalMonthlySpent;
const expenseInsight =
  totalExpenses > totalIncome
    ? "Your expenses are higher than your income. Review your spending."
    : totalExpenses === 0
    ? "You have not recorded any expenses yet. Add transactions to get insights."
    : `You have spent ₹${totalExpenses.toLocaleString("en-IN")} in total. Keep tracking your expenses to manage your money better.`;
const [showAddForm, setShowAddForm] = useState(false);
const [savingsGoals, setSavingsGoals] = useState([]);
const [editingGoalId, setEditingGoalId] = useState(null);

const [showGoalForm, setShowGoalForm] = useState(false);

const [goalForm, setGoalForm] = useState({
  name: "",
  targetAmount: "",
  savedAmount: "",
  deadline: ""
});

useEffect(() => {
  fetch("https://fintrack-ai-jyeo.onrender.com/savings-goals")
    .then((response) => response.json())
    .then((data) => {
      const formattedGoals = data.map((goal) => ({
        id: goal.id,
        name: goal.name,
        targetAmount: goal.target_amount,
        savedAmount: goal.saved_amount,
        deadline: goal.deadline,
      }));

      setSavingsGoals(formattedGoals);
    })
    .catch((error) => {
      console.error("Failed to load savings goals:", error);
    });
}, []);

const [formData, setFormData] = useState({
  name: "",
  category: "Food",
  date: new Date().toISOString().slice(0, 10),
  amount: "",
  type: "expense"
});
const [editingTransactionId, setEditingTransactionId] = useState(null);

const handleAddTransaction = async () => {
  if (
    !formData.name.trim() ||
    !formData.amount ||
    Number(formData.amount) <= 0
  ) {
    alert("Please enter a valid name and amount.");
    return;
  }

  const transactionData = {
    ...formData,
    amount: Number(formData.amount),
  };

  try {
    const isEditing = editingTransactionId !== null;

    const response = await fetch(
      isEditing
        ? `https://fintrack-ai-jyeo.onrender.com/transactions/${editingTransactionId}`
        : "https://fintrack-ai-jyeo.onrender.com/transactions",
      {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transactionData),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to save transaction.");
    }

    const savedTransaction = await response.json();

    if (isEditing) {
      setTransactionList((previous) =>
        previous.map((transaction) =>
          transaction.id === editingTransactionId
            ? savedTransaction
            : transaction
        )
      );
    } else {
      setTransactionList((previous) => [
        savedTransaction,
        ...previous,
      ]);
    }

    setFormData({
      name: "",
      category: "Food",
      date: new Date().toISOString().slice(0, 10),
      amount: "",
      type: "expense",
    });

    setEditingTransactionId(null);
    setShowAddForm(false);

    alert(
      isEditing
        ? "Transaction updated successfully!"
        : "Transaction saved successfully!"
    );
  } catch (error) {
    console.error("Transaction error:", error);
    alert("Could not save transaction. Please try again.");
  }
};

const handleEditTransaction = (transaction) => {
  setEditingTransactionId(transaction.id);

  setFormData({
    name: transaction.name,
    category: transaction.category,
    date: transaction.date,
    amount: String(transaction.amount),
    type: transaction.type,
  });

  setShowAddForm(true);
};
const handleDeleteTransaction = async (id) => {
  try {
    const response = await fetch(`https://fintrack-ai-jyeo.onrender.com/transactions/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete transaction");
    }

    setTransactionList((previous) =>
      previous.filter((transaction) => transaction.id !== id)
    );

    alert("Transaction deleted successfully!");
  } catch (error) {
    console.error("Delete error:", error);
    alert("Could not delete transaction. Please try again.");
  }
};
const handleAddGoal = async () => {
  // Validate the form
  if (
    !goalForm.name.trim() ||
    !goalForm.targetAmount ||
    !goalForm.deadline ||
    Number(goalForm.targetAmount) <= 0 ||
    Number(goalForm.savedAmount || 0) < 0 ||
    Number(goalForm.savedAmount || 0) > Number(goalForm.targetAmount)
  ) {
    alert("Please enter valid savings goal details.");
    return;
  }

  try {
    // Send savings goal to FastAPI backend
    const response = await fetch("https://fintrack-ai-jyeo.onrender.com/savings-goals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: goalForm.name.trim(),
        target_amount: Number(goalForm.targetAmount),
        saved_amount: Number(goalForm.savedAmount || 0),
        deadline: goalForm.deadline,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.detail
          ? JSON.stringify(errorData.detail)
          : "Failed to add savings goal."
      );
    }

    const data = await response.json();

    // Convert backend response into frontend format
    const newGoal = {
      id: data.id,
      name: data.name,
      targetAmount: data.target_amount,
      savedAmount: data.saved_amount,
      deadline: data.deadline,
    };

    // Update the savings goals list
    setSavingsGoals((previous) => [...previous, newGoal]);

    // Reset the form
    setGoalForm({
      name: "",
      targetAmount: "",
      savedAmount: "",
      deadline: "",
    });

    setShowGoalForm(false);

    alert("Savings goal added successfully!");
  } catch (error) {
    console.error("Savings goal error:", error);
    alert("Could not save savings goal: " + error.message);
  }
};
const handleUpdateGoal = async () => {
  if (
    !goalForm.name.trim() ||
    !goalForm.targetAmount ||
    !goalForm.deadline ||
    Number(goalForm.targetAmount) <= 0 ||
    Number(goalForm.savedAmount || 0) < 0 ||
    Number(goalForm.savedAmount || 0) > Number(goalForm.targetAmount)
  ) {
    alert("Please enter valid savings goal details.");
    return;
  }

  try {
    const response = await fetch(
      `https://fintrack-ai-jyeo.onrender.com/savings-goals/${editingGoalId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: goalForm.name.trim(),
          target_amount: Number(goalForm.targetAmount),
          saved_amount: Number(goalForm.savedAmount || 0),
          deadline: goalForm.deadline,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(JSON.stringify(errorData.detail));
    }

    const data = await response.json();

    const updatedGoal = {
      id: data.id,
      name: data.name,
      targetAmount: data.target_amount,
      savedAmount: data.saved_amount,
      deadline: data.deadline,
    };

    setSavingsGoals((previous) =>
      previous.map((goal) =>
        goal.id === editingGoalId ? updatedGoal : goal
      )
    );

    setEditingGoalId(null);
    setGoalForm({
      name: "",
      targetAmount: "",
      savedAmount: "",
      deadline: "",
    });
    setShowGoalForm(false);

    alert("Savings goal updated successfully!");
  } catch (error) {
    console.error("Update goal error:", error);
    alert("Could not update savings goal: " + error.message);
  }
};
const handleDeleteGoal = async (id) => {
  try {
    const response = await fetch(
      `https://fintrack-ai-jyeo.onrender.com/savings-goals/${id}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete savings goal");
    }

    setSavingsGoals((previous) =>
      previous.filter((goal) => goal.id !== id)
    );

    alert("Savings goal deleted successfully!");
  } catch (error) {
    console.error("Delete goal error:", error);
    alert("Could not delete savings goal. Please try again.");
  }
};
const handleEditGoal = (goal) => {
 setEditingGoalId(goal.id);

  setGoalForm({
    name: goal.name,
    targetAmount: String(goal.targetAmount),
    savedAmount: String(goal.savedAmount),
    deadline: goal.deadline,
  });

  setShowGoalForm(true);
};



  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Transactions", icon: ArrowLeftRight },
    { name: "Budgets", icon: Wallet },
    { name: "Analytics", icon: ChartNoAxesCombined },
    { name: "Savings Goals", icon: Target },
  ];

  return (
    <div className={`app-container ${darkMode ? "dark-mode" : ""}`}>
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><IndianRupee size={23} /></div>
          <span>FinTrack<span className="brand-ai"> AI</span></span>
          <button className="close-menu" onClick={() => setMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <p className="nav-label">MENU</p>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button
  className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
  onClick={() => {
    setActivePage("Settings");
    setMenuOpen(false);
  }}
>
            <Settings size={19} />
            <span>Settings</span>
          </button>
          <div className="profile">
            <div className="avatar">RR</div>
            <div>
              <strong>My Account</strong>
              <small>Personal Finance</small>
            </div>
          </div>
        </div>
      </aside>

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMenuOpen(true)}>
              <Menu size={23} />
            </button>
            <div>
              <h1>{activePage}</h1>
              <p>Welcome back! Here's your financial overview.</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
  className="search-button"
  onClick={() => {
    setShowSearch(!showSearch);
    setShowNotifications(false);
  }}
>
  <Search size={19} />
</button>

<button
  className="notification-button"
  onClick={() => {
    setShowNotifications(!showNotifications);
    setShowSearch(false);
  }}
>
  <Bell size={19} />
</button>
            <div className="avatar top-avatar">RR</div>
          </div>
        {showSearch && (
  <div className="search-panel">
    <input
      type="text"
      placeholder="Search transactions..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      autoFocus
    />
    <button onClick={() => {
      setShowSearch(false);
      setSearchTerm("");
    }}>
      Close
    </button>
  </div>
)}

{showNotifications && (
  <div className="notification-panel">
    <h3>Notifications</h3>
    <p>You are all caught up!</p>
    <button onClick={() => setShowNotifications(false)}>
      Close
    </button>
  </div>
)}
        </header>

        {activePage === "Dashboard" && (
  <section className="dashboard-content">
          <div className="welcome-row">
            <div>
              <h2>Financial Overview</h2>
              <p>Track your money. Build your future.</p>
            </div>
            <button className="add-button" onClick={() => setShowAddForm(true)}>
              <Plus size={18} /> Add Transaction
            </button>
          </div>

          <section className="stats-grid">
            <div className="stat-card balance-card">
              <div className="stat-heading">
                <span>Total Balance</span>
                <div className="stat-icon"><Wallet size={20} /></div>
              </div>
              <h2>₹{totalBalance.toLocaleString("en-IN")}</h2>
              <p className="stat-positive"><ArrowUpRight size={16} /> 12.5% <span>vs last month</span></p>
            </div>

            <div className="stat-card">
              <div className="stat-heading">
                <span>Total Income</span>
                <div className="stat-icon income-icon"><ArrowDownRight size={20} /></div>
              </div>
              <h2>₹{totalIncome.toLocaleString("en-IN")}</h2>
              <p className="stat-positive"><ArrowUpRight size={16} /> 8.2% <span>vs last month</span></p>
            </div>

            <div className="stat-card">
              <div className="stat-heading">
                <span>Total Expenses</span>
                <div className="stat-icon expense-icon"><ArrowUpRight size={20} /></div>
              </div>
              <h2>₹{totalExpenses.toLocaleString("en-IN")}</h2>
              <p className="stat-negative"><ArrowUpRight size={16} /> 4.3% <span>vs last month</span></p>
            </div>

            <div className="stat-card">
              <div className="stat-heading">
                <span>Total Savings</span>
                <div className="stat-icon savings-icon"><Target size={20} /></div>
              </div>
              <h2>₹{totalSavings.toLocaleString("en-IN")}</h2>
          
              <p className="stat-positive"><ArrowUpRight size={16} /> 15.4% <span>vs last month</span></p>
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Income vs Expenses</h3>
                  <p>Your financial activity over time</p>
                </div>
                <span className="period-label">Last 6 months</span>
              </div>

              <div className="chart-legend">
                <span><i className="legend-income" /> Income</span>
                <span><i className="legend-expense" /> Expenses</span>
              </div>

              <div className="chart-area">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#16a34a" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9edf2" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Area type="monotone" dataKey="income" stroke="#16a34a" fill="url(#incomeGradient)" strokeWidth={3} />
                    <Area type="monotone" dataKey="expenses" stroke="#f59e0b" fill="url(#expenseGradient)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel ai-panel">
              <div className="ai-heading">
                <div className="ai-sparkle"><Sparkles size={20} /></div>
                <div>
                  <h3>FinTrack AI Insights</h3>
                  <p>Your smart finance companion</p>
                </div>
              </div>
             <div className="ai-message">
  <h4>
    {totalMonthlySpent === 0
      ? "No Spending Recorded"
      : "Your Financial Insight"}
  </h4>

  {totalMonthlySpent === 0 ? (
    <p>Add expenses to receive personalized spending insights.</p>
  ) : (
    <p>
      Your highest spending category is{" "}
      <strong>{highestSpendingCategory.name}</strong>,
      with ₹{highestSpendingCategory.spent.toLocaleString("en-IN")} spent this month.
    </p>
  )}
</div>
              <div className="ai-tip">
                <strong>Smart tip</strong>
                <p>
  Review your {highestSpendingCategory.name.toLowerCase()} expenses
  to find more opportunities to save.
</p>
              </div>
              <button className="ai-button" onClick={() => setActivePage("AI Assistant")}>
                <Sparkles size={16} /> Explore AI Insights
              </button>
            </div>
          </section>

          <section className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Your latest money movements</p>
              </div>
              <button className="view-all" onClick={() => setActivePage("Transactions")}>View all</button>
            </div>

            <div className="transaction-list">
             {transactionsList.slice(0, 5).map((transaction, index) => (
                <div className="transaction-row" key={index}>
                  <div className={`transaction-icon ${transaction.type}`}>
                    {transaction.type === "income" ? <ArrowDownRight size={19} /> : <ArrowUpRight size={19} />}
                  </div>
                  <div className="transaction-details">
                    <strong>{transaction.name}</strong>
                    <small>{transaction.category} · {transaction.date}</small>
                  </div>
                  <strong className={transaction.type === "income" ? "amount-income" : "amount-expense"}>
                    {transaction.type === "income" ? "+" : "-"}₹{transaction.amount.toLocaleString("en-IN")}
                  </strong>
                  <button
  type="button"
  onClick={() => handleEditTransaction(transaction)}
  className="edit-goal-btn"
>
  Edit
</button> 
                  <button
  type="button"
  onClick={() => handleDeleteTransaction(transaction.id)}
  className="delete-transaction-btn"
  style={{
  display: "inline-flex",
  marginLeft: "12px",
  padding: "7px 12px",
  background: "#fff1f2",
  color: "#dc2626",
  border: "1px solid #fecaca",
  borderRadius: "8px",
  cursor: "pointer"
}}
>
  Delete
</button>
                </div>
              ))}
            </div>
          </section>

          <footer className="footer">
            FinTrack AI · Smart Personal Finance Manager
          </footer>
          </section>
)}
    

{activePage === "Transactions" && (
  <section className="dashboard-content">
    <div className="welcome-row">
      <div>
        <h2>All Transactions</h2>
        <p>Track your income and expenses.</p>
      </div>
     
    </div>

    <div className="transaction-list">
      {transactionsList.map((transaction, index) => (
        <div className="transaction-row" key={index}>
          <div className="transaction-details">
            <strong>{transaction.name}</strong>
            <small>
              {transaction.category} · {transaction.date}
            </small>
          </div>

          <strong>
            {transaction.type === "income" ? "+" : "-"}₹
            {transaction.amount.toLocaleString("en-IN")}
          </strong>
        <button
  type="button"
  onClick={() => handleEditTransaction(transaction)}
  className="edit-goal-btn"
>
  Edit
</button>
        <button
  type="button"
  className="delete-transaction-btn"
  onClick={() => handleDeleteTransaction(transaction.id)}
>
  Delete
</button>
</div>
      ))}
    </div>
  </section>
)}
{activePage === "Budgets" && (
  <section className="dashboard-content">
    <div className="welcome-row">
      <div>
        <h2>Monthly Budgets</h2>
        <p>Plan your spending and manage your money.</p>
      </div>
    </div>

    <div className="stats-grid">
      <div className="stat-card">
        <span>Total Budget</span>
        <h2>₹{monthlyBudget.toLocaleString("en-IN")}</h2> 
      </div>

      <div className="stat-card">
        <span>Amount Spent</span>
        <h2>₹{totalMonthlySpent.toLocaleString("en-IN")}</h2>
      </div>

      <div className="stat-card">
        <span>Remaining Budget</span>
        <h2>₹{remainingBudget.toLocaleString("en-IN")}</h2>
      </div>
    </div>

    <section className="panel">
  <h3>Budget Overview</h3>

  <div className="budget-list">
    {budgetCategories.map((budget) => {
      const spent = getCategorySpent(budget.name);
      const rawPercentage = (spent / budget.limit) * 100;

const percentage = Math.min(rawPercentage, 100);

const warning =
  rawPercentage >= 100
    ? `Over budget by ₹${(spent - budget.limit).toLocaleString("en-IN")}`
    : rawPercentage >= 80
    ? "You are close to your budget limit!"
    : "";
      return (
        <div className="budget-item" key={budget.name}>
          <div className="budget-item-header">
            <strong>{budget.name}</strong>
            <span>
              ₹{spent.toLocaleString("en-IN")} / ₹
              {budget.limit.toLocaleString("en-IN")}
            </span>
          </div>
          {warning && (
  <p className={`budget-warning ${
    rawPercentage >= 100 ? "budget-danger" : ""
  }`}>
    {warning}
  </p>
)}

          <div className="budget-progress-track">
            <div
              className="budget-progress-fill"
              style={{
  width: `${percentage}%`,
  backgroundColor: rawPercentage >= 100 ? "#dc2626" : "#16a34a"
}}
            />
          </div>
        </div>
      );
    })}
  </div>
</section>
  </section>
)}
{activePage === "Analytics" && (
  <section className="dashboard-content">
    <div className="welcome-row">
      <div>
        <h2>Financial Analytics</h2>
        <p>Understand your income, expenses and savings.</p>
      </div>
    </div>

    {(() => {
      const income = transactionList
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expenses = transactionList
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const savings = income - expenses;
      const savingsRate = income > 0
  ? (savings / income) * 100
  : 0;

      const categories = transactionList
        .filter((t) => t.type === "expense")
        .reduce((result, t) => {
          result[t.category] =
            (result[t.category] || 0) + Number(t.amount);
          return result;
        }, {});

      const categoryData = Object.entries(categories);

      const monthlyData = transactionList.reduce((result, transaction) => {
 const month = transaction.date?.slice(0, 7);
  if (!month) return result;

  if (!result[month]) {
    result[month] = { month, income: 0, expenses: 0 };
  }

  if (transaction.type === "income") {
    result[month].income += Number(transaction.amount);
  } else if (transaction.type === "expense") {
    result[month].expenses += Number(transaction.amount);
  }

  return result;
}, {});

const monthlyChartData = Object.values(monthlyData).sort(
  (a, b) => a.month.localeCompare(b.month)
);

      return (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Income</span>
              <h2>₹{income.toLocaleString("en-IN")}</h2>
            </div>

            <div className="stat-card">
              <span>Total Expenses</span>
              <h2>₹{expenses.toLocaleString("en-IN")}</h2>
            </div>

            <div className="stat-card">
              <span>Net Savings</span>
              <h2>₹{savings.toLocaleString("en-IN")}</h2>
            </div>
            <div className="stat-card">
  <span>Savings Rate</span>
  <h2>{savingsRate.toFixed(1)}%</h2>
</div>
          </div>

          <section className="panel">
            <h3>Expense Breakdown</h3>

            {categoryData.length === 0 ? (
              <p>No expense data available yet.</p>
            ) : (
              categoryData.map(([category, amount]) => {
                const percentage =
                  expenses > 0 ? (amount / expenses) * 100 : 0;

                return (
                  <div className="budget-item" key={category}>
                    <div className="budget-item-header">
                      <strong>{category}</strong>
                      <span>
                        ₹{amount.toLocaleString("en-IN")} (
                        {percentage.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="budget-progress-track">
                      <div
                        className="budget-progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </section>
       <section className="panel">
  <h3>Category-wise Expense Chart</h3>

  {categoryData.length === 0 ? (
    <p>No expense data available yet.</p>
  ) : (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={categoryData.map(([name, value]) => ({
            name,
            value,
          }))}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {categoryData.map((item, index) => (
            <Cell
              key={item[0]}
              fill={["#16a34a", "#f59e0b", "#3b82f6", "#ef4444", "#8b5cf6"][index % 5]}
            />
          ))}
        </Pie>
        
  <Tooltip
  formatter={(value) =>
    `₹${Number(value).toLocaleString("en-IN")}`
  }
/>
      </PieChart>
    </ResponsiveContainer>
  )}
</section></>
      );
    })()}
          <section className="panel">
        <h3>Monthly Income vs Expenses</h3>
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
  data={monthlyChartData}
  margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis
  tickFormatter={(value) => `₹${value.toLocaleString("en-IN")}`}
/>
              <Tooltip
  formatter={(value, name) => [
    `₹${Number(value).toLocaleString("en-IN")}`,
    name === "income" ? "Income" : "Expenses"
  ]}
/>
              <Legend />
              <Area
                type="monotone"
                dataKey="income"
                stroke="#16a34a"
                fill="#bbf7d0"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#f59e0b"
                fill="#fde68a"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
  </section>
)}

{activePage === "Savings Goals" && (
  <section className="dashboard-content">
    <div className="welcome-row">
      <div>
        <h2>My Savings Goals</h2>
        <p>Set targets, track your progress, and build your future.</p>
      </div>
      <button
        className="add-button"
        onClick={() => setShowGoalForm(true)}
      >
        + Add Savings Goal
      </button>
    </div>

    {showGoalForm && (
      <div className="transaction-modal">
        <h3>Create Savings Goal</h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (editingGoalId !== null) {
  handleUpdateGoal();
} else {
  handleAddGoal();
}
          }}
        >
          <label>Goal Name</label>
          <input
            type="text"
            placeholder="e.g. Buy a Laptop"
            value={goalForm.name}
            onChange={(e) =>
              setGoalForm({ ...goalForm, name: e.target.value })
            }
            required
          />

          <label>Target Amount (₹)</label>
          <input
            type="number"
            min="1"
            value={goalForm.targetAmount}
            onChange={(e) =>
              setGoalForm({ ...goalForm, targetAmount: e.target.value })
            }
            required
          />

          <label>Already Saved (₹)</label>
          <input
            type="number"
            min="0"
            value={goalForm.savedAmount}
            onChange={(e) =>
              setGoalForm({ ...goalForm, savedAmount: e.target.value })
            }
          />

          <label>Target Date</label>
          <input
            type="date"
            value={goalForm.deadline}
            onChange={(e) =>
              setGoalForm({ ...goalForm, deadline: e.target.value })
            }
            required
          />

          <div className="modal-actions">
            <button type="button" onClick={() => setShowGoalForm(false)}>
              Cancel
            </button>
            <button type="submit">Save Goal</button>
          </div>
        </form>
      </div>
    )}

    {savingsGoals.length === 0 ? (
      <div className="stat-card" style={{ marginTop: "24px", padding: "40px", textAlign: "center" }}>
        <h3>No savings goals yet</h3>
        <p>Create your first goal to start tracking your savings.</p>
      </div>
    ) : (
      <div className="stats-grid" style={{ marginTop: "24px" }}>
        {savingsGoals.map((goal) => {
          const progress = Math.min(
            (goal.savedAmount / goal.targetAmount) * 100,
            100
          );

          return (
            <div className="stat-card" key={goal.id}>
              <h3>{goal.name}</h3>
              <p>Target: ₹{goal.targetAmount.toLocaleString("en-IN")}</p>
              <p>Saved: ₹{goal.savedAmount.toLocaleString("en-IN")}</p>

              <div style={{ background: "#e5e7eb", height: "12px", borderRadius: "10px", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${progress}%`,
                    height: "100%",
                    background: "#16a34a",
                    borderRadius: "10px"
                  }}
                />
              </div>

              <p>{progress.toFixed(1)}% completed</p>
              <p>Target date: {goal.deadline}</p>
<button
  type="button"
  className="edit-goal-btn"
  onClick={() => handleEditGoal(goal)}
>
  Edit Goal
</button>
            <button
                className="delete-transaction-btn"
                onClick={() => handleDeleteGoal(goal.id)}
              >
                Delete Goal
              </button>
            </div>
          );
        })}
      </div>
    )}
  </section>
)}

{showAddForm && (
  <div className="modal-overlay">
    <div className="transaction-modal">
      <h2>Add New Transaction</h2>
      <p>Enter your income or expense details.</p>

      <form onSubmit={(e) => {
        e.preventDefault();
        handleAddTransaction();
      }}>
        <label>Transaction Name</label>
        <input
          type="text"
          placeholder="e.g. Grocery Shopping"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          required
        />

        <label>Transaction Type</label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({...formData, type: e.target.value})}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <label>Category</label>
        <select
          value={formData.category}
          onChange={(e) => setFormData({...formData, category: e.target.value})}
        >
          <option>Food</option>
          <option>Shopping</option>
          <option>Transport</option>
          <option>Entertainment</option>
          <option>Bills</option>
          <option>Salary</option>
          <option>Other</option>
        </select>

        <label>Amount (₹)</label>
        <input
          type="number"
          placeholder="Enter amount"
          min="0.01"
          step="0.01"
          value={formData.amount}
          onChange={(e) => setFormData({...formData, amount: e.target.value})}
          required
        />

        <label>Date</label>
        <input
          type="date"
          value={formData.date}
          onChange={(e) => setFormData({...formData, date: e.target.value})}
          required
        />

        <div className="modal-actions">
          <button
            type="button"
            onClick={() => setShowAddForm(false)}
          >
            Cancel
          </button>

          <button type="submit">
            Save Transaction
          </button>
        </div>
      </form>
    </div>
  </div>
)}

{activePage === "Settings" && (
  <section className="dashboard-content">
    <div className="welcome-row">
      <div>
        <h2>Settings</h2>
        <p>Manage your account and application preferences.</p>
      </div>
    </div>

    <section className="panel">
      <h3>Profile Settings</h3>
      <p><strong>Name:</strong> Rishabh Raj</p>
      <p><strong>Account:</strong> Personal Finance</p>
    </section>

   <section className="panel">
  <h3>Appearance</h3>
  <div className="settings-control">
    <p>Dark Mode</p>
    <button
      type="button"
      onClick={() => setDarkMode(!darkMode)}
    >
      {darkMode ? "Turn Off" : "Turn On"}
    </button>
  </div>
</section>
   <section className="panel">
  <h3>Currency</h3>

  <div className="settings-control">
    <p>Select your preferred currency</p>

    <select
      value={currency}
      onChange={(e) => setCurrency(e.target.value)}
    >
      <option value="INR">Indian Rupee (₹)</option>
      <option value="USD">US Dollar ($)</option>
      <option value="EUR">Euro (€)</option>
      <option value="GBP">British Pound (£)</option>
    </select>
  </div>
</section>

    <section className="panel">
      <h3>Security</h3>
      <p>Account security settings will be available here.</p>
    </section>

    <section className="panel">
      <h3>Data Management</h3>
      <p>Manage your financial data and exports.</p>
    </section>
  </section>
)}

</main>
 </div>
  );
}

export default App;
