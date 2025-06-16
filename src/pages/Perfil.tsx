import './Perfil.css';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContex';

const Perfil: React.FC = () => {
  const { usuario, actualizarUsuario } = useAuth();

  const [nuevoNombre, setNuevoNombre] = useState(usuario?.nombre || '');
  const [nuevaImagen, setNuevaImagen] = useState<File | null>(null);
  const [mensaje, setMensaje] = useState('');

  const handleImagenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNuevaImagen(e.target.files[0]);
    }
  };

  const actualizarNombre = async () => {
    const formData = new FormData();
    formData.append('nombre', nuevoNombre);
    formData.append('email', usuario!.email); // 👈 necesario para backend

    try {
      const res = await fetch(`http://127.0.0.1:8000/actualizar-perfil`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        actualizarUsuario({ nombre: nuevoNombre });
        setMensaje('Nombre actualizado correctamente.');
      } else {
        setMensaje('Error al actualizar el nombre.');
      }
    } catch {
      setMensaje('Error de conexión al actualizar nombre.');
    }
  };

  const actualizarAvatar = async () => {
    if (!nuevaImagen) {
      setMensaje('Selecciona una imagen primero.');
      return;
    }

    const formData = new FormData();
    formData.append('email', usuario!.email);
    formData.append('nombre', usuario!.nombre); // 👈 necesario para no romper el endpoint
    formData.append('avatar', nuevaImagen);

    try {
      const res = await fetch(`http://127.0.0.1:8000/actualizar-perfil`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        const nuevaURL = `http://127.0.0.1:8000/avatar/${usuario!.email}?t=${Date.now()}`; // 👈 forzar recarga
        actualizarUsuario({ avatar_url: nuevaURL });
        setMensaje('Avatar actualizado correctamente.');
      } else {
        setMensaje('Error al actualizar avatar.');
      }
    } catch {
      setMensaje('Error de conexión al actualizar avatar.');
    }
  };

  return (
    <div className="perfil-wrapper">
      <div className="perfil-card">
        <h2>Mi Perfil</h2>

        {usuario && (
          <img
            src={usuario.avatar_url}
            alt="Avatar"
            className="perfil-avatar"
          />
        )}

        <label className="perfil-label">Nuevo nombre:</label>
        <input
          type="text"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
          className="perfil-input"
        />
        <button className="perfil-button" onClick={actualizarNombre}>
          Actualizar Nombre
        </button>

        <label className="perfil-label">Nueva imagen:</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImagenChange}
          className="perfil-input"
        />
        <button className="perfil-button" onClick={actualizarAvatar}>
          Actualizar Avatar
        </button>

        <button
          className="perfil-button perfil-danger"
          onClick={async () => {
            const confirmar = window.confirm('¿Estás seguro de que deseas eliminar tu cuenta? Esta acción no se puede deshacer.');
            if (!confirmar) return;

            try {
              const res = await fetch('http://127.0.0.1:8000/borrar-usuario', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: usuario!.email })
              });

              if (res.ok) {
                setMensaje('Cuenta eliminada. ¡Hasta pronto!');
                setTimeout(() => window.location.href = '/', 1500);
              } else {
                setMensaje('Error al eliminar cuenta.');
              }
            } catch {
              setMensaje('Error de conexión al borrar cuenta.');
            }
          }}
        >
          Borrar Cuenta
        </button>

        {mensaje && <p className="perfil-message">{mensaje}</p>}
      </div>
    </div>
  );
};

export default Perfil;
