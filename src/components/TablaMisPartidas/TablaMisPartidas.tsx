import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContex';
import { Link } from 'react-router-dom';

type Partida = {
  id_partida: number;
  nombre: string;
  descripcion: string;
  dias_semana: string;
  horario: string;
  codigo_invitacion: string;
};

const TablaMisPartidas: React.FC = () => {
  const { usuario } = useAuth();
  const [partidas, setPartidas] = useState<Partida[]>([]);

  useEffect(() => {
    if (!usuario) return;

    fetch(`http://localhost:8000/mis-partidas?email=${usuario.email}`)
      .then((res) => res.json())
      .then((data) => setPartidas(data));
  }, [usuario]);

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Mis Partidas</h2>
      {partidas.length === 0 ? (
        <p>No estás participando en ninguna partida.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Días</th>
              <th>Horario</th>
              <th>Invitación</th>
            </tr>
          </thead>
          <tbody>
            {partidas.map((partida) => (
              <tr key={partida.id_partida}>
                <td>
                  <Link to={`/partida/${partida.id_partida}`}>
                    {partida.nombre}
                  </Link>
                </td>
                <td>{partida.descripcion}</td>
                <td>{partida.dias_semana}</td>
                <td>{partida.horario}</td>
                <td>{partida.codigo_invitacion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TablaMisPartidas;
