import React, { useState } from 'react';
import './App.css';

const Registro = ({ onNavigate }) => {
    const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: Details
    const [estudiante, setEstudiante] = useState({
        nombre: '',
        email: '',
        password: '',
        codigo: '',
        ciclo: '',
        carrera: '',
        modalidad: 'Presencial',
        verificationCode: ''
    });
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setEstudiante({
            ...estudiante,
            [e.target.name]: e.target.value
        });
    };

    const sendVerificationCode = async () => {
        if (!estudiante.email) {
            setError('Por favor ingresa un correo electrónico primero');
            return;
        }
        
        try {
            setMensaje('Enviando código...');
            const response = await fetch('http://localhost:5000/send-verification', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: estudiante.email }),
            });
            
            const data = await response.json();
            
            if (response.ok) {
                setMensaje('Código enviado a tu correo.');
                setStep(2);
                setError('');
            } else {
                setError(data.error);
                setMensaje('');
            }
        } catch (err) {
            setError('Error al enviar el código');
            setMensaje('');
        }
    };

    const verifyCode = async () => {
        if (!estudiante.verificationCode) {
            setError('Por favor ingresa el código de verificación');
            return;
        }

        try {
            const response = await fetch('http://localhost:5000/verify-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    email: estudiante.email,
                    code: estudiante.verificationCode 
                }),
            });
            
            if (response.ok) {
                setMensaje('Código verificado correctamente.');
                setStep(3);
                setError('');
            } else {
                setError('Código incorrecto');
                setMensaje('');
            }
        } catch (err) {
            setError('Error al verificar el código');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/estudiantes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(estudiante),
            });
            
            const data = await response.json();
            
            if (response.ok) {
                setMensaje('Registro exitoso. Ahora puedes iniciar sesión.');
                setError('');
                setTimeout(() => onNavigate('login'), 2000);
            } else {
                setError(data.error);
                setMensaje('');
            }
        } catch (err) {
            setError('Error al conectar con el servidor');
        }
    };

    return (
        <div className="matricula-container">
            <div className="registro-card">
                <h2>Registro de Estudiante</h2>
                
                {step === 1 && (
                    <div className="step-container">
                        <input
                            type="email"
                            name="email"
                            placeholder="Correo electrónico"
                            value={estudiante.email}
                            onChange={handleChange}
                            required
                            autoComplete="email"
                        />
                        <button onClick={sendVerificationCode}>Enviar Código</button>
                    </div>
                )}

                {step === 2 && (
                    <div className="step-container">
                        <p>Hemos enviado un código a {estudiante.email}</p>
                        <input
                            type="text"
                            name="verificationCode"
                            placeholder="Ingresa el código de verificación"
                            value={estudiante.verificationCode}
                            onChange={handleChange}
                            required
                            autoComplete="off"
                        />
                        <button onClick={verifyCode}>Verificar Código</button>
                        <button className="link-btn" onClick={() => setStep(1)}>Cambiar correo</button>
                    </div>
                )}

                {step === 3 && (
                    <form onSubmit={handleSubmit}>
                        <input
                            type="text"
                            name="nombre"
                            placeholder="Nombre completo"
                            value={estudiante.nombre}
                            onChange={handleChange}
                            required
                            autoComplete="name"
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Contraseña"
                            value={estudiante.password}
                            onChange={handleChange}
                            required
                            autoComplete="new-password"
                        />
                        <input
                            type="text"
                            name="codigo"
                            placeholder="Código de estudiante"
                            value={estudiante.codigo}
                            onChange={handleChange}
                            required
                            autoComplete="username"
                        />
                        <input
                            type="number"
                            name="ciclo"
                            placeholder="Ciclo (ej: 1-9)"
                            value={estudiante.ciclo}
                            onChange={handleChange}
                            required
                        />
                        <input
                            type="text"
                            name="carrera"
                            placeholder="Carrera"
                            value={estudiante.carrera}
                            onChange={handleChange}
                            required
                        />
                        <select
                            name="modalidad"
                            value={estudiante.modalidad}
                            onChange={handleChange}
                        >
                            <option value="Presencial">Presencial</option>
                            <option value="Virtual">Virtual</option>
                            <option value="Semipresencial">Semipresencial</option>
                        </select>
                        
                        <button type="submit">Completar Registro</button>
                    </form>
                )}
                
                {mensaje && <div className="success-message">{mensaje}</div>}
                {error && <div className="error-message">{error}</div>}
                
                <p className="login-link">
                    ¿Ya tienes cuenta? <button className="link-btn" onClick={() => onNavigate('login')}>Inicia sesión</button>
                </p>
            </div>
        </div>
    );
};

export default Registro;
