import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ReestablecerContrasena: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [nueva, setNueva] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('http://127.0.0.1:8000/reestablecer-contrasena', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, nueva })
      });

      const data = await res.json();
      if (res.ok) {
        setMensaje('Contraseña actualizada correctamente. Redirigiendo...');
        setTimeout(() => navigate('/login'), 2500);
      } else {
        setMensaje(data.detail || 'Error al reestablecer la contraseña');
      }
    } catch {
      setMensaje('Error de conexión con el servidor.');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>Reestablecer Contraseña</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Nueva contraseña:
          <input
            type="password"
            value={nueva}
            onChange={(e) => setNueva(e.target.value)}
            required
          />
        </label>
        <br />
        <button type="submit">Cambiar contraseña</button>
      </form>
      {mensaje && <p>{mensaje}</p>}
    </div>
  );
};

export default ReestablecerContrasena;