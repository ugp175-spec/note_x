import { useState } from 'react';
import AuthForm from './components/AuthForm.jsx';
import NotesDashboard from './components/NotesDashboard';

function App()
{
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const handleLogout = () =>
    {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    if (!user)
    {
        return <AuthForm onAuthSuccess={setUser} />;
    }

    return <NotesDashboard user={user} onLogout={handleLogout} />;
}

export default App;