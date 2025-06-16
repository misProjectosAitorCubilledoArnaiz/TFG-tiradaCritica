import './CrearPartida.css';

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContex';

// Componente para que un usuario cree una nueva partida
const CrearPartida: React.FC = () => {
  // Estados para los campos del formulario
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [diasSemana, setDiasSemana] = useState('');
  const [horario, setHorario] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);
  const [mensaje, setMensaje] = useState('');

  const navigate = useNavigate();
  const { usuario } = useAuth(); // Obtener el usuario autenticado

  // Maneja el envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuario) {
      setMensaje('Debes iniciar sesión para crear una partida.');
      return;
    }

    // Construcción del formulario para enviar al backend
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);
    formData.append('dias_semana', diasSemana);
    formData.append('horario', horario);
    if (imagen) {
      formData.append('imagen', imagen);
    }

    try {
      // Enviar solicitud al backend para crear la partida
      const res = await fetch('http://127.0.0.1:8000/crear-partida', {
        method: 'POST',
        headers: {
          'X-User-Email': usuario.email // Email del usuario para autenticar la petición
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setMensaje('¡Partida creada con éxito!');
        setTimeout(() => navigate('/mis-partidas'), 2000); // Redirige tras éxito
      } else {
        setMensaje(data.detail || 'Error al crear la partida.');
      }
    } catch {
      setMensaje('Error de conexión con el servidor.');
    }
  };

  return (
    <div className="crear-partida-wrapper">
      <div className="crear-partida-card">
        <h2>Crear Nueva Partida</h2>
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          {/* Campo de nombre */}
          <label>
            Nombre:
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>

          {/* Campo de descripción */}
          <label>
            Descripción:
            <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />
          </label>

          {/* Campo de días de juego */}
          <label>
            Días de la semana (ej. Lunes, Miércoles):
            <input type="text" value={diasSemana} onChange={(e) => setDiasSemana(e.target.value)} required />
          </label>

          {/* Campo de horario */}
          <label>
            Horario (HH:MM):
            <input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} required />
          </label>

          {/* Campo de imagen opcional */}
          <label>
            Imagen (opcional):
            <input type="file" accept="image/*" onChange={(e) => setImagen(e.target.files?.[0] || null)} />
          </label>

          <button type="submit">Crear Partida</button>
        </form>

        {/* Mensaje de éxito o error */}
        {mensaje && <p>{mensaje}</p>}
      </div>
    </div>
  );
};

export default CrearPartida;
