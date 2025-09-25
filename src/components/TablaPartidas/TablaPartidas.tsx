import React, { useEffect, useState } from 'react';
import './TablaPartidas.css';
import { useAuth } from '../../context/AuthContex';
import { API_BASE_URL } from '../../config';

// Tipos
interface Comentario {
  texto: string;
  nombre: string;
  fecha: string;
}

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
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [comentarioNuevo, setComentarioNuevo] = useState('');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [partidaSeleccionada, setPartidaSeleccionada] = useState<Partida | null>(null);

  // Carga todas las partidas disponibles desde el backend
  const cargarPartidas = () => {
    fetch(`${API_BASE_URL}/partidas`)
      .then(res => res.json())
      .then(data => setPartidas(data));
  };

  // Llama a cargarPartidas una vez al montar el componente
  useEffect(() => {
    cargarPartidas();
  }, []);

  // Permite a un usuario unirse a una partida con un código de invitación
  const unirseAPartida = async () => {
    if (!usuario?.email) {
      setMensaje('Debes iniciar sesión para unirte a una partida');
      return;
    }

    try {
      const res = await fetch(
        `${API_BASE_URL}/unirse-a-partida?email=${usuario.email}&codigo=${codigoInvitacion}`,
        { method: 'POST' }
      );
      const data = await res.json();
      setMensaje(data.mensaje || 'Unión completada');
      setCodigoInvitacion('');
    } catch (err) {
      console.error(err);
      setMensaje('Error al unirse a la partida');
    }
  };

  // Borra una partida si el usuario confirma la acción
  const borrarPartida = async (id_partida: number) => {
    if (!window.confirm("¿Estás seguro de que deseas borrar esta partida?")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/partida/${id_partida}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      setMensaje(data.mensaje || 'Partida borrada');
      cargarPartidas(); // Recarga la lista de partidas
    } catch (err) {
      console.error(err);
      setMensaje('Error al borrar la partida');
    }
  };

  // Carga los comentarios de una partida específica
  const cargarComentarios = async (id_partida: number) => {
    const res = await fetch(`${API_BASE_URL}/comentarios/${id_partida}`);
    const data = await res.json();
    setComentarios(data);
  };

  // Selecciona una partida y carga sus comentarios
  const seleccionarPartida = async (partida: Partida) => {
    setPartidaSeleccionada(partida);
    setMostrarFormulario(false);
    await cargarComentarios(partida.id_partida);
  };

  // Envía un nuevo comentario para la partida seleccionada
  const enviarComentario = async () => {
    if (!comentarioNuevo || !usuario) return;

    await fetch(`${API_BASE_URL}/comentarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        texto: comentarioNuevo,
        id_usuario: usuario.id_usuario,
        id_partida: partidaSeleccionada?.id_partida
      })
    });

    setComentarioNuevo('');
    setMostrarFormulario(false);
    if (partidaSeleccionada) cargarComentarios(partidaSeleccionada.id_partida);
  };

  return (
    <div className="partidas-comentarios-container">
      {/* Panel de comentarios de la partida seleccionada */}
      {partidaSeleccionada && (
        <div className="comentarios-panel">
          <h3>Comentarios de "{partidaSeleccionada.nombre}"</h3>

          {usuario && (
            <button onClick={() => setMostrarFormulario(!mostrarFormulario)} className="boton-comentario">
              {mostrarFormulario ? 'Cancelar' : 'Añadir nuevo comentario'}
            </button>
          )}

          {mostrarFormulario && (
            <div>
              <textarea
                rows={4}
                className="comentario-textarea"
                value={comentarioNuevo}
                onChange={(e) => setComentarioNuevo(e.target.value)}
              />
              <button onClick={enviarComentario}>Enviar</button>
            </div>
          )}

          <div className="comentarios-lista">
            {comentarios.map((comentario, idx) => (
              <div key={idx} className="comentario-item">
                <strong>{comentario.nombre}:</strong>
                <p>{comentario.texto}</p>
              </div>
            ))}
          </div>
          
          <button
            onClick={() => setPartidaSeleccionada(null)}
            style={{
              marginTop: '2rem',
              backgroundColor: '#444',
              color: 'white',
              border: 'none',
              padding: '0.6rem 1rem',
              cursor: 'pointer',
              width: '100%'
            }}
          >
            Cerrar comentarios
          </button>
        </div>
      )}

      {/* Lista de partidas disponibles */}
      <div className={`partidas-container ${partidaSeleccionada ? 'shrink' : ''}`}>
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
          <div
            key={partida.id_partida}
            className="partida-card"
            onClick={() => seleccionarPartida(partida)}
          >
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
              <span><strong>Jugadores:</strong> {partida.numero_jugadores}</span>
              <span><strong>Código:</strong> {partida.codigo_invitacion}</span>
            </div>
            {usuario?.esAdmin && (
              <button
                style={{
                  marginTop: '0.5rem',
                  background: 'red',
                  color: 'white',
                  border: 'none',
                  padding: '0.3rem 0.6rem',
                  cursor: 'pointer'
                }}
                onClick={(e) => {
                  e.stopPropagation(); // Evita que se abra el panel de comentarios al hacer click en borrar
                  borrarPartida(partida.id_partida);
                }}
              >
                🗑 Borrar
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TablaPartidas;
