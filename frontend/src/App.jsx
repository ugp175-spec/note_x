import { useState } from 'react';
import AuthForm from './components/AuthForm';
import NotesDashboard from './components/NotesDashboard';
import ExpenseTracker from './components/ExpenseTracker';

function App()
{
    const [user, setUser] = useState(() =>
    {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    const [activeTab, setActiveTab] = useState('diary');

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

    return (
        <div>
            <nav
                style={{
                    display : 'flex',
                    justifyContent : 'space-between',
                    alignItems : 'center',
                    padding : '10px 20px',
                    backgroundColor : '#12100e',
                    borderBottom : '1px solid #2e2923',
                    position : 'sticky',
                    top : 0,
                    zIndex : 50
                }}
            >
                <div style={{ display : 'flex', gap : '8px' }}>
                    <button
                        onClick={() => setActiveTab('diary')}
                        style={{
                            padding : '7px 16px',
                            borderRadius : '8px',
                            border : '1px solid #38312a',
                            backgroundColor : activeTab === 'diary' ? '#c8a27a' : '#1b1815',
                            color : activeTab === 'diary' ? '#1b1510' : '#e7e2d9',
                            fontWeight : 600,
                            cursor : 'pointer'
                        }}
                    >
                        Diary
                    </button>
                    <button
                        onClick={() => setActiveTab('expenses')}
                        style={{
                            padding : '7px 16px',
                            borderRadius : '8px',
                            border : '1px solid #38312a',
                            backgroundColor : activeTab === 'expenses' ? '#c8a27a' : '#1b1815',
                            color : activeTab === 'expenses' ? '#1b1510' : '#e7e2d9',
                            fontWeight : 600,
                            cursor : 'pointer'
                        }}
                    >
                        Expenses
                    </button>
                </div>

                <button
                    onClick={handleLogout}
                    style={{
                        padding : '6px 14px',
                        borderRadius : '8px',
                        border : '1px solid #38312a',
                        backgroundColor : 'transparent',
                        color : '#b7a896',
                        cursor : 'pointer'
                    }}
                >
                    Logout
                </button>
            </nav>

            {activeTab === 'diary'
                ? <NotesDashboard user={user} onLogout={handleLogout} />
                : <ExpenseTracker user={user} />}
        </div>
    );
}

export default App;