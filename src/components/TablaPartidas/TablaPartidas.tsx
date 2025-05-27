import React, { useEffect, useState } from 'react';
import './TablaPartidas.css'; // Importa estilos externos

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
  const [partidas, setPartidas] = useState<Partida[]>([]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/partidas')
      .then(res => res.json())
      .then(data => setPartidas(data));
  }, []);

  return (
    <div className="partidas-container">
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