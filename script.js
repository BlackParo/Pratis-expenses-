// ===============================
// Expense Wallet
// Local Storage Application
// ===============================

const STORAGE_KEY = "expenseWalletData";
const THEME_KEY = "expenseWalletTheme";

let appData = {
    balance: 0,
    expenses: []
};

let editingId = null;


// ===============================
// DOM Elements
// ===============================

const balanceElement = document.getElementById("balance");
const startingBalanceElement = document.getElementById("startingBalance");
const totalExpenseElement = document.getElementById("totalExpense");
const expenseList = document.getElementById("expenseList");
const expenseCount = document.getElementById("expenseCount");

const expenseForm = document.getElementById("expenseForm");

const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const noteInput = document.getElementById("note");
const dateInput = document.getElementById("date");

const balanceModal = document.getElementById("balanceModal");
const balanceInput = document.getElementById("balanceInput");

const setBalanceBtn = document.getElementById("setBalanceBtn");
const saveBalanceBtn = document.getElementById("saveBalanceBtn");
const closeModal = document.getElementById("closeModal");

const clearBtn = document.getElementById("clearBtn");

const themeBtn = document.getElementById("themeBtn");

const editModal = document.getElementById("editModal");
const closeEditModal = document.getElementById("closeEditModal");

const editAmount = document.getElementById("editAmount");
const editCategory = document.getElementById("editCategory");
const editNote = document.getElementById("editNote");
const editDate = document.getElementById("editDate");
const saveEditBtn = document.getElementById("saveEditBtn");


// ===============================
// Category Icons
// ===============================

const categoryIcons = {
    Food: "🍔",
    Travel: "🚗",
    Shopping: "🛍️",
    Bills: "📄",
    Education: "📚",
    Entertainment: "🎮",
    Health: "💊",
    Other: "📦"
};


// ===============================
// Load Data
// ===============================

function loadData() {

    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {

        try {

            const parsedData = JSON.parse(savedData);

            appData = {
                balance: Number(parsedData.balance) || 0,
                expenses: Array.isArray(parsedData.expenses)
                    ? parsedData.expenses
                    : []
            };

        } catch (error) {

            console.log("Data loading error:", error);

        }
    }

    renderApp();
}


// ===============================
// Save Data
// ===============================

function saveData() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appData)
    );
}


// ===============================
// Currency Format
// ===============================

function formatMoney(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


// ===============================
// Calculate Total Expense
// ===============================

function getTotalExpense() {

    return appData.expenses.reduce(
        (total, expense) => total + Number(expense.amount),
        0
    );
}


// ===============================
// Render App
// ===============================

function renderApp() {

    const totalExpense = getTotalExpense();

    const remainingBalance =
        Number(appData.balance) - totalExpense;

    balanceElement.textContent =
        formatMoney(remainingBalance);

    startingBalanceElement.textContent =
        formatMoney(appData.balance);

    totalExpenseElement.textContent =
        formatMoney(totalExpense);

    renderExpenses();
}


// ===============================
// Render Expenses
// ===============================

function renderExpenses() {

    if (appData.expenses.length === 0) {

        expenseList.innerHTML = `
            <div id="emptyState" class="empty-state">
                <div class="empty-icon">💸</div>
                <h3>No expenses yet</h3>
                <p>Your expense history will appear here.</p>
            </div>
        `;

        expenseCount.textContent = "0 expenses";

        return;
    }


    const sortedExpenses = [...appData.expenses].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    );


    expenseList.innerHTML = sortedExpenses.map(expense => {

        const icon =
            categoryIcons[expense.category] || "📦";

        const note =
            expense.note && expense.note.trim()
                ? escapeHTML(expense.note)
                : "No note";


        return `
            <div class="expense-item">

                <div class="expense-left">

                    <div class="category-icon">
                        ${icon}
                    </div>

                    <div class="expense-info">

                        <h3>
                            ${escapeHTML(expense.category)}
                        </h3>

                        <p>
                            ${note} • ${formatDate(expense.date)}
                        </p>

                    </div>

                </div>


                <div class="expense-right">

                    <div class="expense-amount">
                        -${formatMoney(expense.amount)}
                    </div>

                    <button
                        class="action-btn edit-btn"
                        onclick="openEdit('${expense.id}')"
                        title="Edit"
                    >
                        ✏️
                    </button>

                    <button
                        class="action-btn delete-btn"
                        onclick="deleteExpense('${expense.id}')"
                        title="Delete"
                    >
                        🗑️
                    </button>

                </div>

            </div>
        `;

    }).join("");


    expenseCount.textContent =
        `${appData.expenses.length} ${
            appData.expenses.length === 1
                ? "expense"
                : "expenses"
        }`;
}


// ===============================
// Add Expense
// ===============================

expenseForm.addEventListener("submit", function(event) {

    event.preventDefault();


    const amount = Number(amountInput.value);

    const category = categoryInput.value;

    const note = noteInput.value.trim();

    const date = dateInput.value;


    if (!amount || amount <= 0) {

        alert("Please enter a valid amount.");

        return;
    }


    if (!category) {

        alert("Please select a category.");

        return;
    }


    if (!date) {

        alert("Please select a date.");

        return;
    }


    const expense = {

        id:
            Date.now().toString() +
            Math.random().toString(36).substring(2),

        amount: amount,

        category: category,

        note: note,

        date: date

    };


    appData.expenses.push(expense);

    saveData();

    renderApp();


    expenseForm.reset();

    setTodayDate();

    amountInput.focus();

});


// ===============================
// Set Starting Balance
// ===============================

setBalanceBtn.addEventListener("click", function() {

    balanceInput.value = appData.balance || "";

    balanceModal.classList.add("show");

    setTimeout(() => {
        balanceInput.focus();
    }, 100);

});


saveBalanceBtn.addEventListener("click", function() {

    const value = Number(balanceInput.value);


    if (value < 0 || isNaN(value)) {

        alert("Please enter a valid balance.");

        return;
    }


    appData.balance = value;

    saveData();

    renderApp();

    balanceModal.classList.remove("show");

});


closeModal.addEventListener("click", function() {

    balanceModal.classList.remove("show");

});


// ===============================
// Delete Expense
// ===============================

function deleteExpense(id) {

    const expense = appData.expenses.find(
        item => item.id === id
    );


    if (!expense) return;


    const confirmDelete = confirm(
        `Delete this ${formatMoney(expense.amount)} expense?`
    );


    if (!confirmDelete) return;


    appData.expenses =
        appData.expenses.filter(
            item => item.id !== id
        );


    saveData();

    renderApp();
}


// ===============================
// Clear All
// ===============================

clearBtn.addEventListener("click", function() {

    if (appData.expenses.length === 0) {

        alert("There are no expenses to clear.");

        return;
    }


    const confirmed = confirm(
        "Are you sure you want to delete all expenses?"
    );


    if (!confirmed) return;


    appData.expenses = [];

    saveData();

    renderApp();

});


// ===============================
// Open Edit Modal
// ===============================

function openEdit(id) {

    const expense = appData.expenses.find(
        item => item.id === id
    );


    if (!expense) return;


    editingId = id;


    editAmount.value = expense.amount;

    editCategory.value = expense.category;

    editNote.value = expense.note;

    editDate.value = expense.date;


    editModal.classList.add("show");

}


// ===============================
// Save Edited Expense
// ===============================

saveEditBtn.addEventListener("click", function() {

    if (!editingId) return;


    const amount = Number(editAmount.value);

    const category = editCategory.value;

    const note = editNote.value.trim();

    const date = editDate.value;


    if (!amount || amount <= 0) {

        alert("Please enter a valid amount.");

        return;
    }


    if (!category || !date) {

        alert("Please fill all required fields.");

        return;
    }


    const expense = appData.expenses.find(
        item => item.id === editingId
    );


    if (!expense) return;


    expense.amount = amount;

    expense.category = category;

    expense.note = note;

    expense.date = date;


    saveData();

    renderApp();


    editingId = null;

    editModal.classList.remove("show");

});


// ===============================
// Close Edit Modal
// ===============================

closeEditModal.addEventListener("click", function() {

    editingId = null;

    editModal.classList.remove("show");

});


// ===============================
// Close Modal When Clicking Outside
// ===============================

window.addEventListener("click", function(event) {

    if (event.target === balanceModal) {

        balanceModal.classList.remove("show");

    }


    if (event.target === editModal) {

        editingId = null;

        editModal.classList.remove("show");

    }

});


// ===============================
// Date
// ===============================

function setTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month =
        String(today.getMonth() + 1).padStart(2, "0");

    const day =
        String(today.getDate()).padStart(2, "0");


    dateInput.value =
        `${year}-${month}-${day}`;
}


function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ===============================
// Security Helper
// ===============================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// ===============================
// Dark Mode
// ===============================

function loadTheme() {

    const savedTheme =
        localStorage.getItem(THEME_KEY);


    if (savedTheme === "dark") {

        document.body.classList.add("dark");

        themeBtn.textContent = "☀️";

    } else {

        document.body.classList.remove("dark");

        themeBtn.textContent = "🌙";

    }
}


themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("dark");


    const isDark =
        document.body.classList.contains("dark");


    localStorage.setItem(
        THEME_KEY,
        isDark ? "dark" : "light"
    );


    themeBtn.textContent =
        isDark ? "☀️" : "🌙";

});


// ===============================
// Start App
// ===============================

setTodayDate();

loadTheme();

loadData();
