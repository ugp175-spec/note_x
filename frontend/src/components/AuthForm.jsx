import { useState } from 'react';
import { loginUser, registerUser } from '../services/api';
import './AuthForm.css';

function AuthForm({ onAuthSuccess })
{
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) =>
    {
        e.preventDefault();
        setError('');
        setLoading(true);

        try
        {
            const data = isLogin
                ? await loginUser(email, password)
                : await registerUser(username, email, password);

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            onAuthSuccess(data.user);
        }
        catch (err)
        {
            setError(err.message);
        }
        finally
        {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-book">
                {/* Left decorative journal cover */}
                <div className="auth-cover">
                    <div className="cover-badge">PERSONAL JOURNAL</div>
                    <h1>NoteX Diary</h1>
                    <p>A quiet, private space to write your thoughts on pages that feel real.</p>
                    <div className="cover-footer">
                        <span>Encrypted Auth</span>
                        <span>•</span>
                        <span>Cloud Synced</span>
                    </div>
                </div>

                {/* Right form side */}
                <div className="auth-panel">
                    <h2>{isLogin ? 'Welcome Back' : 'Create Your Diary'}</h2>
                    <p className="auth-subtitle">
                        {isLogin
                            ? 'Sign in to open your journal pages.'
                            : 'Start your personal collection of entries.'}
                    </p>

                    {error && <p className="error-msg">{error}</p>}

                    <form onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div className="input-group">
                                <label>Username</label>
                                <input
                                    type="text"
                                    placeholder="How should we address you?"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        <div className="input-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label>Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Please wait...' : (isLogin ? 'Open My Diary' : 'Create Account')}
                        </button>
                    </form>

                    <button
                        type="button"
                        className="auth-toggle-btn"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setError('');
                        }}
                    >
                        {isLogin
                            ? "New here? Create an account"
                            : 'Already have a diary? Sign in'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AuthForm;