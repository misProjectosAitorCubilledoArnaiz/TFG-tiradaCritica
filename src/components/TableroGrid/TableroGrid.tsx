import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import './TableroGrid.css';
import { API_BASE_URL } from '../../config';
import { io, Socket } from 'socket.io-client';

type Token = {
  id: string;
  nombre: string;
  x: number;
  y: number;
  imagen: string;
  id_partida: string;
};

const GRID_SIZE = 10;

const TableroGrid: React.FC = () => {
  const { id: idPartida } = useParams<{ id: string }>();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [draggedTokenId, setDraggedTokenId] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!idPartida) return;

    const socket = io(API_BASE_URL);
    socketRef.current = socket;

    socket.emit('join_partida', idPartida);

    socket.on('estado-tablero', (data: Token[]) => {
      setTokens(data.filter(t => t.id_partida === idPartida));
    });

    socket.on('token-movido', (updated: Token) => {
      setTokens(prev => prev.map(t => t.id === updated.id ? updated : t));
    });

    socket.on('nuevo_token', (nuevo: Token) => {
      if (nuevo.id_partida === idPartida) {
        setTokens(prev => [...prev, nuevo]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [idPartida]);

  const moverToken = (id: string, x: number, y: number) => {
    socketRef.current?.emit('mover_token', { id, x, y, id_partida: idPartida });
  };

  const handleDrop = (x: number, y: number) => {
    if (draggedTokenId) {
      moverToken(draggedTokenId, x, y);
      setDraggedTokenId(null);
    }
  };

  return (
    <>
      <div className="tablero">
        {[...Array(GRID_SIZE)].map((_, y) =>
          [...Array(GRID_SIZE)].map((_, x) => (
            <div
              key={`${x}-${y}`}
              className="celda"
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(x, y)}
            >
              {tokens.filter(t => t.x === x && t.y === y).map(t => (
                <img
                  key={t.id}
                  src={t.imagen}
                  alt={t.nombre}
                  draggable
                  onDragStart={() => setDraggedTokenId(t.id)}
                  style={{ width: '100%', height: '100%' }}
                />
              ))}
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
        <button
          onClick={() => {
            if (idPartida) {
              socketRef.current?.emit('limpiar_tablero', { id_partida: idPartida });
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
