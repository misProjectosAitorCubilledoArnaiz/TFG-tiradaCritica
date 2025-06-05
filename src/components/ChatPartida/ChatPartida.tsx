import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface MensajeChat {
  id: number;
  autor: string;
  contenido: string;
  fecha: string;
}

const ChatPartida: React.FC = () => {
  const { id: idPartida } = useParams();
  const [mensajes, setMensajes] = useState<MensajeChat[]>([]);

const cargarMensajes = async () => {
  if (!idPartida) return;
  try {
    const res = await fetch(`http://127.0.0.1:8000/mensajes-de-partida?id_partida=${idPartida}`);
    const data = await res.json();

    if (Array.isArray(data)) {
      setMensajes(data);
    } else {
      console.error("Respuesta no esperada del backend:", data);
      setMensajes([]); 
    }

  } catch (err) {
    console.error("Error al cargar mensajes del chat", err);
  }
};


  useEffect(() => {
    cargarMensajes();
    const intervalo = setInterval(cargarMensajes, 5000); // Refresca cada 5 segundos
    return () => clearInterval(intervalo);
  }, [idPartida]);

  return (
    <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: '1rem' }}>
      {mensajes.map(m => (
        <div key={m.id} style={{ marginBottom: '0.5rem' }}>
          <strong>{m.autor}</strong>: {m.contenido}
          <br />
          <small>{new Date(m.fecha).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
};

export default ChatPartida;
