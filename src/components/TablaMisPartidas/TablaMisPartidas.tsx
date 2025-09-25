import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContex';
import { Link } from 'react-router-dom';
import './TablaPartidas.css';
import { API_BASE_URL } from '../../config';
// Tipo para representar una partida
type Partida = {
  id_partida: number;
  nombre: string;
  descripcion: string;
  dias_semana: string;
  horario: string;
  codigo_invitacion: string;
  id_master: number;
  numero_jugadores: number;
  imagen_url?: string;
};

const TablaMisPartidas: React.FC = () => {
  const { usuario } = useAuth();
  const [partidas, setPartidas] = useState<Partida[]>([]);
  const [mensaje, setMensaje] = useState('');

  // Esta función carga las partidas en las que participa el usuario
  const cargarPartidas = () => {
    if (!usuario) return;
    fetch(`${API_BASE_URL}/mis-partidas?email=${usuario.email}`)
      .then((res) => res.json())
      .then((data) => setPartidas(data));
  };

  // Se ejecuta al montar el componente o cuando cambia el usuario
  useEffect(() => {
    cargarPartidas();
  }, [usuario]);

  // Esta función borra una partida si el usuario confirma la acción
  const borrarPartida = async (id_partida: number) => {
    if (!window.confirm("¿Estás seguro de que deseas borrar esta partida?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/partida/${id_partida}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      setMensaje(data.mensaje || 'Partida borrada');
      cargarPartidas(); // Actualiza la lista después de borrar
    } catch (err) {
      console.error(err);
      setMensaje('Error al borrar la partida');
    }
  };

  return (
    <div className="partidas-container">
      <h2>Mis Partidas</h2>
      {mensaje && <p style={{ color: 'green' }}>{mensaje}</p>}

      {partidas.length === 0 ? (
        <p>No estás participando en ninguna partida.</p>
      ) : (
        partidas.map((partida) => (
          <div key={partida.id_partida} className="partida-card">
            <h2 className="partida-nombre">
              <Link to={`/partida/${partida.id_partida}`}>{partida.nombre}</Link>
            </h2>
            <div className="partida-contenido">
              <img
                src={partida.imagen_url || "/images/partida-imagen-generica.png"}
                alt="Imagen de partida"
                className="partida-imagen"
              />
              <div className="partida-descripcion">{partida.descripcion}</div>
            </div>
            <div className="partida-detalles">
              <span><strong>Horario:</strong> {partida.horario}</span>
              <span><strong>Días:</strong> {partida.dias_semana}</span>
              <span><strong>Jugadores:</strong> {partida.numero_jugadores}</span>
              <span><strong>Código:</strong> {partida.codigo_invitacion}</span>
            </div>

            {/* Botón de borrar visible solo si el usuario es el máster */}
            {usuario?.id_usuario === partida.id_master && (
              <button
                style={{
                  marginTop: '0.5rem',
                  background: 'red',
                  color: 'white',
                  border: 'none',
                  padding: '0.3rem 0.6rem',
                  cursor: 'pointer'
                }}
                onClick={() => borrarPartida(partida.id_partida)}
              >
                🗑 Borrar
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default TablaMisPartidas;
