import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import './TableroGrid.css';
import { useParams } from 'react-router-dom';

// Tipo de dato para representar un token en el tablero
type Token = {
  id: string;
  nombre: string;
  x: number;
  y: number;
  imagen: string;
  id_partida: string;
};

// Tamaño de la cuadrícula (10x10)
const GRID_SIZE = 10;

// Inicialización del socket
const socket = io('http://localhost:8000');

const TableroGrid: React.FC = () => {
  const [tokens, setTokens] = useState<Token[]>([]); // Lista de tokens visibles en el tablero
  const { id: idPartida } = useParams<{ id: string }>(); // ID de la partida obtenida de la URL
  const [draggedTokenId, setDraggedTokenId] = useState<string | null>(null); // Token que está siendo arrastrado

  // Conexión inicial y configuración de eventos del socket
  useEffect(() => {
    if (!idPartida) return;

    socket.emit('join_partida', idPartida); // Unirse a la sala de la partida

    // Recibir estado completo del tablero
    socket.on('estado-tablero', (data: Token[]) => {
      const tokensDeEstaPartida = data.filter(t => t.id_partida === idPartida);
      setTokens(tokensDeEstaPartida);
    });

    // Recibir notificación de que un token fue movido
    socket.on('token-movido', (updated: Token) => {
      setTokens(prev => prev.map(t => t.id === updated.id ? updated : t));
    });

    // Recibir un nuevo token para mostrar en el tablero
    socket.on('nuevo_token', (nuevo: Token) => {
      if (nuevo.id_partida === idPartida) {
        setTokens(prev => [...prev, nuevo]);
      }
    });

    // Limpieza de eventos al desmontar el componente
    return () => {
      socket.off('estado-tablero');
      socket.off('token-movido');
      socket.off('nuevo_token');
    };
  }, [idPartida]);

  // Función para emitir el movimiento de un token a través del socket
  const moverToken = (id: string, x: number, y: number) => {
    socket.emit('mover_token', {
      id,
      x,
      y,
      id_partida: idPartida,
    });
  };

  // Manejo del evento drop al soltar un token en una celda
  const handleDrop = (x: number, y: number) => {
    if (draggedTokenId) {
      moverToken(draggedTokenId, x, y);
      setDraggedTokenId(null); // Reinicia el estado de arrastre
    }
  };

  return (
    <>
      {/* Renderiza la cuadrícula del tablero */}
      <div className="tablero">
        {[...Array(GRID_SIZE)].map((_, y) =>
          [...Array(GRID_SIZE)].map((_, x) => (
            <div
              key={`${x}-${y}`}
              className="celda"
              onDragOver={(e) => e.preventDefault()} // Necesario para permitir el drop
              onDrop={() => handleDrop(x, y)} // Mover el token a esta celda
            >
              {/* Mostrar tokens que están en esta celda */}
              {tokens
                .filter(t => t.x === x && t.y === y)
                .map(t => (
                  <img
                    key={t.id}
                    src={t.imagen}
                    alt={t.nombre}
                    draggable
                    onDragStart={() => setDraggedTokenId(t.id)} // Inicia el arrastre
                    style={{ width: '100%', height: '100%' }}
                  />
                ))}
            </div>
          ))
        )}
      </div>

      {/* Botón para limpiar todos los tokens del tablero */}
      <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
        <button
          onClick={() => {
            if (idPartida) {
              socket.emit('limpiar_tablero', { id_partida: idPartida });
            }
          }}
          style={{
            padding: '0.6rem 1.2rem',
            backgroundColor: '#d32f2f',
            color: 'white',
            fontWeight: 'bold',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
          }}
        >
          Limpiar Tablero
        </button>
      </div>
    </>
  );
};

export default TableroGrid;
