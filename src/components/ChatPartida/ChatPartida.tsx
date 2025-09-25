import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { API_BASE_URL } from '../../config';
// Definición de la estructura esperada para un mensaje del chat
interface MensajeChat {
  id: number;
  autor: string;
  contenido: string;
  fecha: string;
}

const ChatPartida: React.FC = () => {
  // Obtener el ID de la partida desde los parámetros de la URL
  const { id: idPartida } = useParams();

  // Estado que almacena los mensajes del chat
  const [mensajes, setMensajes] = useState<MensajeChat[]>([]);

  // Función que carga los mensajes del backend para esta partida
  const cargarMensajes = async () => {
    if (!idPartida) return;

    try {
      const res = await fetch(`${API_BASE_URL}/mensajes-de-partida?id_partida=${idPartida}`);
      const data = await res.json();

      // Verificar que la respuesta es una lista válida
      if (Array.isArray(data)) {
        setMensajes(data);
      } else {
        console.error("Respuesta no esperada del backend:", data);
        setMensajes([]); // Limpiar si hay error de formato
      }

    } catch (err) {
      console.error("Error al cargar mensajes del chat", err);
    }
  };

  // Efecto que carga los mensajes iniciales y establece un intervalo para recargarlos cada 2 segundos
  useEffect(() => {
    cargarMensajes();
    const intervalo = setInterval(cargarMensajes, 2000); // Recarga cada 2s

    // Limpieza del intervalo cuando se desmonta el componente o cambia la partida
    return () => clearInterval(intervalo);
  }, [idPartida]);

  return (
    // Contenedor con scroll para los mensajes
    <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: '1rem' }}>
      {mensajes.map(m => (
        <div key={m.id} style={{ marginBottom: '0.5rem' }}>
          <strong>{m.autor}</strong>: {m.contenido}
          <br />
          <small>{new Date(m.fecha).toLocaleString()}</small> {/* Formateo legible de la fecha */}
        </div>
      ))}
    </div>
  );
};

export default ChatPartida;
