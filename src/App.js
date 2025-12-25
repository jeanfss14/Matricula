import React, { useState } from 'react';
import './App.css';
import MatriculaSystem from './MatriculaSystem';
import Login from './Login';
import Registro from './Registro';

function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('login'); // login, register, system

  const handleLogin = (userData) => {
    setUser(userData);
    setView('system');
  };

  const handleLogout = () => {
    setUser(null);
    setView('login');
  };

  return (
    <div className="App">
      {view === 'login' && (
        <Login onLogin={handleLogin} onNavigate={setView} />
      )}
      
      {view === 'register' && (
        <Registro onNavigate={setView} />
      )}
      
      {view === 'system' && user && (
        <>
          <nav className="navbar">
            <h1>MATRÍCULA v2.0</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <span>| {user.nombre} |</span>
              <button onClick={handleLogout} className="logout-btn">Cerrar Sesión</button>
            </div>
          </nav>
          <MatriculaSystem estudianteActual={user} />
        </>
      )}
    </div>
  );
}

export default App;
