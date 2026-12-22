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
