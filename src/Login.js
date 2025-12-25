import React, { useState } from 'react';
import './App.css';

const Login = ({ onLogin, onNavigate }) => {
    const [credentials, setCredentials] = useState({
        codigo: '',
        password: ''
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });
            
            const data = await response.json();
            
            if (response.ok) {
                onLogin(data.estudiante);
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError('Error de conexión con el servidor');
        }
    };

    return (
        <div className="matricula-container">
            <div className="login-card">
                <h2>Iniciar Sesión</h2>
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="codigo"
                        placeholder="Código de estudiante"
                        value={credentials.codigo}
                        onChange={handleChange}
                        required
                        autoComplete="username"
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Contraseña"
                        value={credentials.password}
                        onChange={handleChange}
                        required
                        autoComplete="current-password"
                    />
                    <button type="submit">Ingresar</button>
                </form>
                {error && <div className="error-message">{error}</div>}
                <p className="register-link">
                    ¿No tienes cuenta? <button className="link-btn" onClick={() => onNavigate('register')}>Regístrate aquí</button>
                </p>
            </div>
        </div>
    );
};

export default Login;
