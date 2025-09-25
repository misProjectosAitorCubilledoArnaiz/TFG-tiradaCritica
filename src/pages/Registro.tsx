import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Registro.css';
import { API_BASE_URL } from '../config';

const Registro: React.FC = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_BASE_URL}/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, email, contrasena })
      });

      if (response.ok) {
        setMensaje('¡Registro exitoso! Redirigiendo...');
        setTimeout(() => navigate('/login'), 1500);
      } else {
        const data = await response.json();
        setMensaje(data.detail || 'Error al registrar usuario');
      }
    } catch {
      setMensaje('Error de conexión con el servidor');
    }
  };

  return (
    <div className="registro-wrapper">
      <div className="registro-container">
        <h2>Crear Cuenta</h2>
        <form onSubmit={handleSubmit}>
          <label>Nombre:</label>
          <input
            type="text"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
          />

          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <label>Contraseña:</label>
          <input
            type="password"
            value={contrasena}
            onChange={e => setContrasena(e.target.value)}
          />

          <button type="submit">Registrarse</button>

          {mensaje && (
            <p style={{ color: mensaje.includes('exitoso') ? 'green' : 'red' }}>
              {mensaje}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default Registro;
