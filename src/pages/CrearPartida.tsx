import './CrearPartida.css';

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContex';
import { API_BASE_URL } from '../config';

// Componente para que un usuario cree una nueva partida
const CrearPartida: React.FC = () => {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [diasSemana, setDiasSemana] = useState('');
  const [horario, setHorario] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);
  const [mensaje, setMensaje] = useState('');

  const navigate = useNavigate();
  const { usuario } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!usuario) {
      setMensaje('Debes iniciar sesión para crear una partida.');
      return;
    }

    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);
    formData.append('dias_semana', diasSemana);
    formData.append('horario', horario);
    if (imagen) {
      formData.append('imagen', imagen);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/crear-partida`, {
        method: 'POST',
        headers: {
          'X-User-Email': usuario.email
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setMensaje('¡Partida creada con éxito!');
        setTimeout(() => navigate('/mis-partidas'), 2000);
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
          <label>
            Nombre:
            <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>

          <label>
            Descripción:
            <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required />
          </label>

          <label>
            Días de la semana (ej. Lunes, Miércoles):
            <input type="text" value={diasSemana} onChange={(e) => setDiasSemana(e.target.value)} required />
          </label>

          <label>
            Horario (HH:MM):
            <input type="time" value={horario} onChange={(e) => setHorario(e.target.value)} required />
          </label>

          <label>
            Imagen (opcional):
            <input type="file" accept="image/*" onChange={(e) => setImagen(e.target.files?.[0] || null)} />
          </label>

          <button type="submit">Crear Partida</button>
        </form>

        {mensaje && <p>{mensaje}</p>}
      </div>
    </div>
  );
};

export default CrearPartida;
