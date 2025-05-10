import React, { useEffect, useState } from 'react';

type Partida = {
  id_partida: number;
  nombre: string;
  descripcion: string;
  numero_jugadores: number;
  dias_semana: string;
  horario: string;
  codigo_invitacion: string;
};

const TablaPartidas: React.FC = () => {
  const [partidas, setPartidas] = useState<Partida[]>([]);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/partidas')
      .then(res => res.json())
      .then(data => setPartidas(data));
  }, []);

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Descripción</th>
          <th>Jugadores</th>
          <th>Días</th>
          <th>Horario</th>
          <th>Invitación</th>
        </tr>
      </thead>
      <tbody>
        {partidas.map(partida => (
          <tr key={partida.id_partida}>
            <td>{partida.nombre}</td>
            <td>{partida.descripcion}</td>
            <td>{partida.numero_jugadores}</td>
            <td>{partida.dias_semana}</td>
            <td>{partida.horario}</td>
            <td>{partida.codigo_invitacion}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default TablaPartidas;