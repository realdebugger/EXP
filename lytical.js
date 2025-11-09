// ===== FETCH TRANSACTIONS =====
const transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// ===== MONTHLY OVERVIEW CHART =====
const monthlyCtx = document.getElementById("monthlyChart").getContext("2d");

const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let monthlyIncome = new Array(12).fill(0);
let monthlyExpense = new Array(12).fill(0);

transactions.forEach(t => {
  const date = t.date ? new Date(t.date) : new Date();
  const month = date.getMonth();
  if (t.amount > 0) monthlyIncome[month] += Number(t.amount);
  else monthlyExpense[month] += Math.abs(Number(t.amount));
});

const monthlyChart = new Chart(monthlyCtx, {
  type: "bar",
  data: {
    labels: monthNames,
    datasets: [
      { label: "Income", data: monthlyIncome, backgroundColor: "#00e676" },
      { label: "Expense", data: monthlyExpense, backgroundColor: "#ff5252" }
    ]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: "#e0e0e0" }
      }
    },
    scales: {
      x: {
        ticks: { color: "#e0e0e0" },
        grid: { color: "rgba(255, 255, 255, 0.1)" }  // ✅ make grid visible
      },
      y: {
        ticks: { color: "#e0e0e0" },
        grid: { color: "rgba(255, 255, 255, 0.1)" }  // ✅ make grid visible
      }
    }
  }
});


// ===== SAVINGS GOAL TRACKER =====
const currentMonth = new Date().getMonth();
const incomeThisMonth = monthlyIncome[currentMonth];
const expenseThisMonth = monthlyExpense[currentMonth];
const balanceThisMonth = incomeThisMonth - expenseThisMonth;

const goalAmount = 10000;
const progressPercent = Math.min((balanceThisMonth / goalAmount) * 100, 100);

document.getElementById("goal-progress").style.width = progressPercent + "%";
document.getElementById("goal-text").textContent = `Goal: ₹${goalAmount.toLocaleString()} | Saved: ₹${balanceThisMonth.toLocaleString()}`;

// ===== TOP SPENDING CATEGORIES =====
const categoryCtx = document.getElementById("categoryChart").getContext("2d");
const categoryTotals = { Food: 0, Rent: 0, Travel: 0, Shopping: 0, Other: 0 };

transactions.forEach(t => {
  if (t.amount < 0) {
    const txt = t.text.toLowerCase();
    if (txt.includes("food") || txt.includes("hotel") || txt.includes("snack")) categoryTotals.Food += Math.abs(t.amount);
    else if (txt.includes("rent")) categoryTotals.Rent += Math.abs(t.amount);
    else if (txt.includes("travel") || txt.includes("bus") || txt.includes("train")) categoryTotals.Travel += Math.abs(t.amount);
    else if (txt.includes("shop") || txt.includes("mall")) categoryTotals.Shopping += Math.abs(t.amount);
    else categoryTotals.Other += Math.abs(t.amount);
  }
});

const categoryChart = new Chart(categoryCtx, {
  type: "pie",
  data: {
    labels: Object.keys(categoryTotals),
    datasets: [{
      data: Object.values(categoryTotals),
      backgroundColor: ["#00bcd4", "#ff5252", "#ffca28", "#8e24aa", "#4caf50"]
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { color: "#e0e0e0" } }
    }
  }
});

// ===== THEME TOGGLE =====
const themeBtn = document.getElementById("theme-btn");

function setTheme(isLight) {
  if (isLight) {
    document.body.classList.add("light-theme");
    themeBtn.textContent = "☀️";
    localStorage.setItem("theme", "light");
    updateChartColors("#000000");
  } else {
    document.body.classList.remove("light-theme");
    themeBtn.textContent = "🌙";
    localStorage.setItem("theme", "dark");
    updateChartColors("#e0e0e0");
  }
}

// ===== Update chart text colors =====
function updateChartColors(textColor) {
  const gridColor = textColor === "#000000"
    ? "rgba(0, 0, 0, 0.7)"     // light theme
    : "rgba(255, 255, 255, 0.3)"; // dark theme

  // ===== Monthly Chart (has axes) =====
  monthlyChart.options.plugins.legend.labels.color = textColor;
  monthlyChart.options.scales.x.ticks.color = textColor;
  monthlyChart.options.scales.y.ticks.color = textColor;
  monthlyChart.options.scales.x.grid.color = gridColor;  // ✅ grid color
  monthlyChart.options.scales.y.grid.color = gridColor;  // ✅ grid color
  monthlyChart.update();

  // ===== Category Chart (no axes) =====
  categoryChart.options.plugins.legend.labels.color = textColor;
  categoryChart.update();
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
