import React, { useEffect, useState } from 'react';
import './TablaPartidas.css';
import { useAuth } from '../../context/AuthContex';

type Partida = {
  id_partida: number;
  nombre: string;
  descripcion: string;
  numero_jugadores: number;
  dias_semana: string;
  horario: string;
  codigo_invitacion: string;
  imagen_url?: string;
};

const TablaPartidas: React.FC = () => {
  const { usuario } = useAuth();
  const [partidas, setPartidas] = useState<Partida[]>([]);
  const [codigoInvitacion, setCodigoInvitacion] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    fetch('http://127.0.0.1:8000/partidas')
      .then(res => res.json())
      .then(data => setPartidas(data));
  }, []);

  const unirseAPartida = async () => {
    if (!usuario?.email) {
      setMensaje('Debes iniciar sesión para unirte a una partida');
      return;
    }

    try {
      const res = await fetch(`http://127.0.0.1:8000/unirse-a-partida?email=${usuario.email}&codigo=${codigoInvitacion}`, {
        method: 'POST'
      });
      const data = await res.json();
      setMensaje(data.mensaje || 'Unión completada');
      setCodigoInvitacion('');
    } catch (err) {
      console.error(err);
      setMensaje('Error al unirse a la partida');
    }
  };

  return (
    <div className="partidas-container">
      <div className="invitacion-form">
        <label htmlFor="codigo">Inserta un código de invitación para unirte a la partida:</label>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
          <input
            id="codigo"
            value={codigoInvitacion}
            onChange={(e) => setCodigoInvitacion(e.target.value)}
            placeholder="Código de invitación"
          />
          <button onClick={unirseAPartida}>Aceptar</button>
        </div>
        {mensaje && <p style={{ marginTop: '0.5rem' }}>{mensaje}</p>}
      </div>

      {partidas.map(partida => (
        <div key={partida.id_partida} className="partida-card">
          <h2 className="partida-nombre">{partida.nombre}</h2>
          <div className="partida-contenido">
            <img
              src={partida.imagen_url || '/images/partida-imagen-generica.png'}
              alt="Imagen de partida"
              className="partida-imagen"
            />
            <div className="partida-descripcion">{partida.descripcion}</div>
          </div>
          <div className="partida-detalles">
            <span><strong>Horario:</strong> {partida.horario}</span>
            <span><strong>Días:</strong> {partida.dias_semana}</span>
            <span><strong>Jugadores:</strong> {partida.numero_jugadores || '—'}</span>
            <span><strong>Código:</strong> {partida.codigo_invitacion}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TablaPartidas;
