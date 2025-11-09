// Select elements
const balance = document.getElementById("balance");
const money_plus = document.getElementById("money-plus");
const money_minus = document.getElementById("money-minus");
const list = document.getElementById("list");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const addBtn = document.getElementById("add-btn");
const exportCSV = document.getElementById("export-csv");
const exportJSON = document.getElementById("export-json");

// ===== AUDIO FILES =====
const incomeSound = new Audio("income.mpeg");
const expenseSound = new Audio("expense.mpeg");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ===== CHART =====
const chartContext = document.getElementById("expenseChart").getContext("2d");
const expenseChart = new Chart(chartContext, {
  type: "doughnut",
  data: {
    labels: ["Income", "Expense"],
    datasets: [{
      data: [0, 0],
      backgroundColor: ["#28a745", "#dc3545"],
      borderWidth: 1
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        position: "bottom", 
        labels: { 
          color: "#e0e0e0",
          font: {
            size: window.innerWidth < 768 ? 12 : 16 ,   // 👈 Increase or decrease this number to control text size
            weight: '600'
          }
        } 
      } 
    }
  }
});


function updateChartTheme() {
  const legendColor = document.body.classList.contains("light-theme") ? "#000" : "#e0e0e0";
  expenseChart.options.plugins.legend.labels.color = legendColor;
  expenseChart.update();
}

// ===== TOAST =====
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.classList.add("toast", type);
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ===== ADD TRANSACTION =====
function addTransaction() {
  const desc = text.value.trim();
  const amtValue = amount.value.trim();
  if (desc === "" || amtValue === "") return alert("Please enter details!");

  const amt = Number(amtValue);
  const now = new Date();

  const transaction = {
    id: Date.now(),
    text: desc,
    amount: amt,
    date: now.toLocaleString()
  };

  transactions.push(transaction);
  updateLocalStorage();
  init();

  // 🔊 Play sounds
  try {
    if (amt > 0) incomeSound.play();
    else expenseSound.play();
  } catch (e) {
    console.warn("Audio playback failed:", e);
  }

  showToast("Transaction added!");
  text.value = "";
  amount.value = "";
}

// ===== RENDER TRANSACTION =====
function addToList(transaction) {
  const sign = transaction.amount < 0 ? "-" : "+";
  const item = document.createElement("li");
  item.classList.add(transaction.amount < 0 ? "minus" : "plus");

  item.innerHTML = `
    <div class="trans-info">
      <strong>${transaction.text}</strong>
      <small>${transaction.date}</small>
    </div>
    <span>${sign}₹${Math.abs(transaction.amount).toFixed(2)}</span>
    <div class="actions">
      <button class="edit-btn" onclick="editTransaction(${transaction.id})">✏️</button>
      <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
    </div>
  `;
  list.appendChild(item);
}

// ===== EDIT TRANSACTION =====
function editTransaction(id) {
  const t = transactions.find(tr => tr.id === id);
  if (!t) return;

  const newText = prompt("Edit description:", t.text);
  if (newText === null) return; // cancelled
  const newAmount = parseFloat(prompt("Edit amount:", t.amount));
  if (isNaN(newAmount)) return alert("Invalid amount");

  t.text = newText.trim() || t.text;
  t.amount = newAmount;
  updateLocalStorage();
  init();
  showToast("Transaction updated!");
}

// ===== REMOVE TRANSACTION =====
function removeTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  updateLocalStorage();
  init();
  showToast("Transaction deleted", "error");
}

// ===== UPDATE VALUES =====
function updateValues() {
  const amounts = transactions.map(t => t.amount);
  const income = amounts.filter(a => a > 0).reduce((a, b) => a + b, 0);
  const expense = Math.abs(amounts.filter(a => a < 0).reduce((a, b) => a + b, 0));
  const total = income - expense;

  balance.textContent = `₹${total.toFixed(2)}`;
  money_plus.textContent = `+₹${income.toFixed(2)}`;
  money_minus.textContent = `-₹${expense.toFixed(2)}`;

  document.getElementById("total-income").textContent = `₹${income.toFixed(2)}`;
  document.getElementById("total-expense").textContent = `₹${expense.toFixed(2)}`;
  document.getElementById("total-count").textContent = transactions.length;

  expenseChart.data.datasets[0].data = [income, expense];
  expenseChart.update();
}

// ===== EXPORT FUNCTIONS =====
function exportToCSV() {
  if (transactions.length === 0) return showToast("No data to export", "error");

  const csvRows = [
    ["ID", "Description", "Amount", "Date"],
    ...transactions.map(t => [t.id, t.text, t.amount, t.date])
  ].map(r => r.join(",")).join("\n");

  const blob = new Blob([csvRows], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "transactions.csv";
  a.click();
  showToast("CSV Exported!");
}

function exportToJSON() {
  if (transactions.length === 0) {
    showToast("No transactions to export!", "error");
    return;
  }

  try {
    // Convert data into JSON string
    const jsonString = JSON.stringify(transactions, null, 2);

    // Create a Blob with the proper UTF-8 BOM (for Windows/Notepad support)
    const blob = new Blob(["\uFEFF" + jsonString], { type: "application/json;charset=utf-8" });

    // Create download link
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.json";

    // Append and trigger download
    document.body.appendChild(a);
    a.click();

    // Cleanup
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast("✅ Transactions exported successfully!", "success");
  } catch (error) {
    console.error("Export failed:", error);
    showToast("Error exporting JSON!", "error");
  }
}



// ===== LOCAL STORAGE =====
function updateLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

// ===== INIT =====
function init() {
  list.innerHTML = "";
  transactions.forEach(addToList);
  updateValues();
}
init();

// ===== EVENTS =====
addBtn.addEventListener("click", addTransaction);
exportCSV.addEventListener("click", exportToCSV);
exportJSON.addEventListener("click", exportToJSON);

// ===== KEYBOARD SHORTCUT (Enter to Add Transaction) =====
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTransaction();
  }
});

// ===== THEME TOGGLE =====
const themeBtn = document.getElementById("theme-btn");

function setTheme(isLight) {
  if (isLight) {
    document.body.classList.add("light-theme");
    themeBtn.textContent = "☀️";
    localStorage.setItem("theme", "light");
  } else {
    document.body.classList.remove("light-theme");
    themeBtn.textContent = "🌙";
    localStorage.setItem("theme", "dark");
  }

  // 🔥 Update chart legend color
  updateChartTheme();
}


// Load saved theme
window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  setTheme(savedTheme === "light");
});

// Toggle theme when clicked
themeBtn.addEventListener("click", () => {
  const isLight = !document.body.classList.contains("light-theme");
  setTheme(isLight);
});
