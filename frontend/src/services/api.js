const API_URL = import.meta.env.VITE_API_URL || '/api';

const request = async (endpoint, options = {}) =>
{
    const token = localStorage.getItem('token');

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token)
    {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const data = await res.json();

    if (!res.ok)
    {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
};

export const loginUser = (email, password) =>
{
    return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
};

export const getNotes = () =>
{
    return request('/notes', {
        method: 'GET',
    });
};

export const createNote = (title,content,theme) =>
{
    return request('/notes',
        {
            method : 'POST',
            body : JSON.stringify({title,content,theme})
        }
    )
}

export const updateNote = (id, title, content, theme) =>
{
    return request(`/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ title, content, theme })
    });
};

export const deleteNote = (id) =>
{
    return request(`/notes/${id}`, {
        method: 'DELETE',
    });
};

export const registerUser = (username,email,password) =>
{
    return request('/auth/register',{
        method : 'POST',
        body : JSON.stringify({username,email,password})
    })
}

export const getExpenses = (params = {}) =>
{
    const qs = new URLSearchParams(params).toString();
    return request(`/expenses${qs ? `?${qs}` : ''}`, {
        method : 'GET'
    });
};

export const getExpenseSummary = (year) =>
{
    return request(`/expenses/summary?year=${year}`, {
        method : 'GET'
    });
};

export const createExpense = (expenseData) =>
{
    return request('/expenses', {
        method : 'POST',
        body : JSON.stringify(expenseData)
    });
};

export const updateExpense = (id, expenseData) =>
{
    return request(`/expenses/${id}`, {
        method : 'PUT',
        body : JSON.stringify(expenseData)
    });
};

export const deleteExpense = (id) =>
{
    return request(`/expenses/${id}`, {
        method : 'DELETE'
    });
};

export const getBudget = () =>
{
    return request('/user/budget', {
        method : 'GET'
    });
};

export const updateBudget = (monthlyBudget) =>
{
    return request('/user/budget', {
        method : 'PUT',
        body : JSON.stringify({ monthlyBudget })
    });
};