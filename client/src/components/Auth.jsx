
import { useState } from 'react';
import './Auth.css';

function Auth({ onAuthSuccess }) {
    const [isLogin, setIsLogin] = useState(true);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage('');
        setError('');
        setLoading(true);

        try {
            const endpoint = isLogin
                ? 'login'
                : 'register';

            const response = await fetch(
                `http://localhost:5000/api/auth/${endpoint}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(
                        isLogin
                            ? { email, password }
                            : { name, email, password }
                    )
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Authentication failed.');
            }

            if (isLogin) {
                localStorage.setItem('token', data.token);
                localStorage.setItem(
                    'user',
                    JSON.stringify(data.user)
                );

                onAuthSuccess(data.user);
            } else {
                setMessage('Registration successful! You can now log in.');
                setIsLogin(true);
                setName('');
                setPassword('');
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <h1>NoteShare<span>.</span></h1>

                <h2>
                    {isLogin ? 'Welcome Back!' : 'Create Your Account'}
                </h2>

                <p className="auth-subtitle">
                    {isLogin
                        ? 'Log in to continue your learning journey.'
                        : 'Join the student learning community.'}
                </p>

                <form onSubmit={handleSubmit}>

                    {!isLogin && (
                        <>
                            <label>Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(event) =>
                                    setName(event.target.value)
                                }
                                placeholder="Enter your name"
                                required
                            />
                        </>
                    )}

                    <label>Email Address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) =>
                            setEmail(event.target.value)
                        }
                        placeholder="Enter your email"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(event) =>
                            setPassword(event.target.value)
                        }
                        placeholder="Enter your password"
                        minLength={8}
                        required
                    />

                    {message && (
                        <p className="auth-success">{message}</p>
                    )}

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? 'Please wait...'
                            : isLogin
                                ? 'Log In'
                                : 'Create Account'}
                    </button>

                </form>

                <p className="auth-switch">
                    {isLogin
                        ? "Don't have an account?"
                        : 'Already have an account?'}

                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setMessage('');
                            setError('');
                        }}
                    >
                        {isLogin ? 'Register' : 'Log In'}
                    </button>
                </p>

            </div>
        </div>
    );
}

export default Auth;
