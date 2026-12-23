import { useState, useEffect, useCallback } from 'react';
import {
    getExpenses,
    getExpenseSummary,
    createExpense,
    updateExpense,
    deleteExpense,
    getBudget,
    updateBudget
} from '../services/api';
import './ExpenseTracker.css';

const CATEGORIES = ['Food', 'Travel', 'Bills', 'Shopping', 'Health', 'Education', 'Other'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const formatCurrency = (val) =>
    `₹${Number(val || 0).toLocaleString('en-IN', { maximumFractionDigits : 2 })}`;

const todayISO = () => new Date().toISOString().split('T')[0];

function ExpenseTracker({ user })
{
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());
    const [filterCategory, setFilterCategory] = useState('All');
    const [search, setSearch] = useState('');

    const [expenses, setExpenses] = useState([]);
    const [summary, setSummary] = useState(null);
    const [budget, setBudget] = useState(0);

    const [editingId, setEditingId] = useState(null);
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('expense');
    const [category, setCategory] = useState('Food');
    const [date, setDate] = useState(todayISO());
    const [note, setNote] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [statusMsg, setStatusMsg] = useState('');

    const loadData = useCallback(async () =>
    {
        setLoading(true);
        setError('');
        try
        {
            const [list, sum, budgetRes] = await Promise.all([
                getExpenses({
                    month : selectedMonth,
                    year : selectedYear,
                    category : filterCategory
                }),
                getExpenseSummary(selectedYear),
                getBudget()
            ]);
            setExpenses(list);
            setSummary(sum);
            setBudget(budgetRes.monthlyBudget || 0);
        }
        catch (err)
        {
            setError(err.message);
        }
        finally
        {
            setLoading(false);
        }
    }, [selectedMonth, selectedYear, filterCategory]);

    useEffect(() =>
    {
        loadData();
    }, [loadData]);

    const showStatus = (msg) =>
    {
        setStatusMsg(msg);
        setTimeout(() => setStatusMsg(''), 2500);
    };

    const resetForm = () =>
    {
        setEditingId(null);
        setTitle('');
        setAmount('');
        setType('expense');
        setCategory('Food');
        setDate(todayISO());
        setNote('');
    };

    const handleSubmit = async (e) =>
    {
        e.preventDefault();
        if (!title.trim() || !amount || Number(amount) <= 0)
        {
            setError('Enter a valid title and positive amount.');
            return;
        }

        setError('');
        const payload = { title, amount : Number(amount), type, category, date, note };

        try
        {
            if (editingId)
            {
                await updateExpense(editingId, payload);
                showStatus('Entry updated');
            }
            else
            {
                await createExpense(payload);
                showStatus('Entry added');
            }
            resetForm();
            await loadData();
        }
        catch (err)
        {
            setError(err.message);
        }
    };

    const handleEdit = (item) =>
    {
        setEditingId(item._id);
        setTitle(item.title);
        setAmount(String(item.amount));
        setType(item.type || 'expense');
        setCategory(item.category || 'Other');
        setDate(new Date(item.date).toISOString().split('T')[0]);
        setNote(item.note || '');
        window.scrollTo({ top : 0, behavior : 'smooth' });
    };

    const handleDelete = async (id) =>
    {
        if (!window.confirm('Delete this entry permanently?')) return;
        try
        {
            await deleteExpense(id);
            showStatus('Entry deleted');
            if (editingId === id) resetForm();
            await loadData();
        }
        catch (err)
        {
            setError(err.message);
        }
    };

    const handleBudgetChange = (val) =>
    {
        const num = Math.max(0, Number(val) || 0);
        setBudget(num);
    };

    const handleBudgetSave = async () =>
    {
        try
        {
            await updateBudget(budget);
            showStatus('Budget saved');
        }
        catch (err)
        {
            setError(err.message);
        }
    };

    const handleExportCSV = () =>
    {
        const headers = ['Date', 'Title', 'Type', 'Category', 'Amount', 'Note'];
        const rows = filteredExpenses.map((e) => {
            const formattedDate = new Date(e.date).toLocaleDateString('en-IN', {
                day : '2-digit',
                month : 'short',
                year : 'numeric'
            });

            return [
                `"${formattedDate}"`,
                `"${(e.title || '').replace(/"/g, '""')}"`,
                e.type,
                e.category,
                e.amount,
                `"${(e.note || '').replace(/"/g, '""')}"`
            ];
        });

        const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csv], { type : 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `notex-expenses-${selectedYear}-${selectedMonth}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const filteredExpenses = expenses.filter((item) =>
        (item.title || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.note || '').toLowerCase().includes(search.toLowerCase())
    );

    const groupedByDate = filteredExpenses.reduce((acc, item) =>
    {
        const key = new Date(item.date).toISOString().split('T')[0];
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
    }, {});

    const monthExpense = expenses
        .filter((e) => e.type !== 'income')
        .reduce((s, e) => s + e.amount, 0);
    const monthIncome = expenses
        .filter((e) => e.type === 'income')
        .reduce((s, e) => s + e.amount, 0);

    const budgetPct = budget > 0 ? Math.min(100, Math.round((monthExpense / budget) * 100)) : 0;
    const budgetColor = budgetPct >= 90 ? '#ef4444' : budgetPct >= 70 ? '#f59e0b' : '#22c55e';

    const categoryTotals = summary?.byCategory || {};
    const maxCat = Math.max(1, ...Object.values(categoryTotals));

    return (
        <div className="expense-page">
            <header className="expense-header">
                <div>
                    <h1>{user.username}'s Ledger</h1>
                    <p>Date-wise expenses, monthly budgets &amp; yearly totals</p>
                </div>

                <div className="expense-controls">
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    >
                        {MONTHS.map((m, idx) => (
                            <option key={m} value={idx + 1}>{m}</option>
                        ))}
                    </select>

                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                    >
                        {[2024, 2025, 2026, 2027, 2028].map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>

                    <button className="btn-secondary" onClick={handleExportCSV}>
                        Export CSV
                    </button>
                </div>
            </header>

            {error && <p className="desk-error">{error}</p>}
            {statusMsg && <p className="expense-status">{statusMsg}</p>}

            <section className="summary-grid">
                <div className="summary-card">
                    <span>{MONTHS[selectedMonth - 1]} Spent</span>
                    <strong className="text-expense">{formatCurrency(monthExpense)}</strong>
                </div>
                <div className="summary-card">
                    <span>{MONTHS[selectedMonth - 1]} Income</span>
                    <strong className="text-income">{formatCurrency(monthIncome)}</strong>
                </div>
                <div className="summary-card">
                    <span>{selectedYear} Total Spent</span>
                    <strong className="text-expense">{formatCurrency(summary?.totalExpense)}</strong>
                </div>
                <div className="summary-card">
                    <span>{selectedYear} Net Balance</span>
                    <strong className={(summary?.balance || 0) >= 0 ? 'text-income' : 'text-expense'}>
                        {formatCurrency(summary?.balance)}
                    </strong>
                </div>
            </section>

            <section className="budget-box">
                <div className="budget-top">
                    <span>Monthly Budget Goal ({MONTHS[selectedMonth - 1]})</span>
                    <div className="budget-input-wrap">
                        <span>₹</span>
                        <input
                            type="number"
                            min="0"
                            placeholder="Set budget"
                            value={budget || ''}
                            onChange={(e) => handleBudgetChange(e.target.value)}
                            onBlur={handleBudgetSave}
                        />
                    </div>
                </div>
                {budget > 0 && (
                    <>
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width : `${budgetPct}%`, backgroundColor : budgetColor }}
                            />
                        </div>
                        <small>{budgetPct}% used — {formatCurrency(Math.max(0, budget - monthExpense))} remaining</small>
                    </>
                )}
            </section>

            <div className="expense-main">
                <form className="expense-form" onSubmit={handleSubmit}>
                    <h3>{editingId ? 'Edit Entry' : 'Add Entry'}</h3>

                    <div className="type-toggle">
                        <button
                            type="button"
                            className={type === 'expense' ? 'active-exp' : ''}
                            onClick={() => setType('expense')}
                        >
                            Expense
                        </button>
                        <button
                            type="button"
                            className={type === 'income' ? 'active-inc' : ''}
                            onClick={() => setType('income')}
                        >
                            Income
                        </button>
                    </div>

                    <input
                        type="text"
                        placeholder="Title (e.g., Lunch, Metro pass)"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Amount (₹)"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                    />

                    <div className="form-row">
                        <select value={category} onChange={(e) => setCategory(e.target.value)}>
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            required
                        />
                    </div>

                    <input
                        type="text"
                        placeholder="Optional note..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />

                    <div className="form-btns">
                        <button type="submit" className="btn-primary">
                            {editingId ? 'Update Entry' : 'Add Entry'}
                        </button>
                        {editingId && (
                            <button type="button" className="btn-secondary" onClick={resetForm}>
                                Cancel
                            </button>
                        )}
                    </div>

                    <div className="breakdown-box">
                        <h4>{selectedYear} By Category</h4>
                        {Object.keys(categoryTotals).length === 0 ? (
                            <p className="muted">No expenses yet for {selectedYear}.</p>
                        ) : (
                            Object.entries(categoryTotals).map(([cat, val]) => (
                                <div key={cat} className="cat-row">
                                    <div className="cat-label">
                                        <span>{cat}</span>
                                        <span>{formatCurrency(val)}</span>
                                    </div>
                                    <div className="progress-track small">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width : `${Math.round((val / maxCat) * 100)}%`,
                                                backgroundColor : '#c8a27a'
                                            }}
                                        />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </form>

                <section className="expense-list-panel">
                    <div className="list-filters">
                        <input
                            type="text"
                            placeholder="Search title or note..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                        >
                            <option value="All">All Categories</option>
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c}>{c}</option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <p className="muted">Loading ledger...</p>
                    ) : Object.keys(groupedByDate).length === 0 ? (
                        <p className="muted">No entries for {MONTHS[selectedMonth - 1]} {selectedYear}.</p>
                    ) : (
                        Object.entries(groupedByDate).map(([day, items]) =>
                        {
                            const dayTotal = items
                                .filter((i) => i.type !== 'income')
                                .reduce((s, i) => s + i.amount, 0);

                            return (
                                <div key={day} className="day-group">
                                    <div className="day-header">
                                        <span>{new Date(day + 'T00:00:00').toDateString()}</span>
                                        <span>Spent: {formatCurrency(dayTotal)}</span>
                                    </div>

                                    {items.map((item) => (
                                        <div key={item._id} className="expense-row">
                                            <div className="expense-info">
                                                <strong>{item.title}</strong>
                                                <small>{item.category}{item.note ? ` • ${item.note}` : ''}</small>
                                            </div>
                                            <div className="expense-right">
                                                <span className={item.type === 'income' ? 'text-income' : 'text-expense'}>
                                                    {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                                                </span>
                                                <button onClick={() => handleEdit(item)}>Edit</button>
                                                <button className="del-link" onClick={() => handleDelete(item._id)}>Del</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            );
                        })
                    )}
                </section>
            </div>
        </div>
    );
}

export default ExpenseTracker;