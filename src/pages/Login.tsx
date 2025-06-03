import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContex';

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [nombre, setNombre] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [emailRecuperacion, setEmailRecuperacion] = useState('');
  const [recuperando, setRecuperando] = useState(false);

  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, contrasena }),
      });

      if (response.ok) {
        const data = await response.json();
        login({
          id_usuario: data.id_usuario,
          nombre: data.nombre,
          esAdmin: data.es_admin,
          email: data.email,
          avatar_url: `http://localhost:8000/avatar/${data.email}`,
        });
        navigate('/perfil');
      } else {
        setError('Usuario o contraseña incorrectos');
      }
    } catch {
      setError('Error de conexión con el servidor');
    }
  };

  const handleRecuperar = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch('http://127.0.0.1:8000/solicitar-recuperacion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailRecuperacion }),
      });

      if (res.ok) {
        setMensaje('Te hemos enviado un correo con instrucciones para reestablecer tu contraseña.');
      } else {
        setMensaje('No se pudo enviar el correo. Verifica el email ingresado.');
      }
    } catch {
      setMensaje('Error al contactar con el servidor.');
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>{recuperando ? 'Recuperar Contraseña' : 'Iniciar Sesión'}</h2>

      {!recuperando ? (
        <form onSubmit={handleSubmit}>
          <label>
            Nombre:
            <input type="text" value={nombre} onChange={e => setNombre(e.target.value)} />
          </label>
          <br />
          <label>
            Contraseña:
            <input type="password" value={contrasena} onChange={e => setContrasena(e.target.value)} />
          </label>
          <br />
          <button type="submit">Entrar</button>
          <button type="button" onClick={() => {
            setError('');
            setRecuperando(true);
          }}>¿Olvidaste tu contraseña?</button>
          {error && <p style={{ color: 'red' }}>{error}</p>}
        </form>
      ) : (
        <form onSubmit={handleRecuperar}>
          <label>
            Ingresa tu correo:
            <input type="email" value={emailRecuperacion} onChange={e => setEmailRecuperacion(e.target.value)} />
          </label>
          <br />
          <button type="submit">Enviar correo</button>
          <button type="button" onClick={() => {
            setMensaje('');
            setRecuperando(false);
          }}>Volver</button>
          {mensaje && <p>{mensaje}</p>}
        </form>
      )}
    </div>
  );
};

export default Login;