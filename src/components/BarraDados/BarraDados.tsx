import React, { useState } from 'react';
import './BarraDados.css';
import { useAuth } from '../../context/AuthContex';
import { useParams } from 'react-router-dom';

// Lista de tipos de dados disponibles
const dados = [20, 12, 10, 8, 6, 4];

const BarraDados: React.FC = () => {
  // Estado para guardar el historial de tiradas realizadas
  const [resultados, setResultados] = useState<string[]>([]);
  
  // Obtener usuario autenticado desde el contexto
  const { usuario } = useAuth();
  
  // Obtener el id de la partida desde los parámetros de la URL
  const { id: idPartida } = useParams();

  // Función que simula tirar un dado de X lados y guarda el resultado
  const tirarDado = async (lados: number) => {
    // Calcular resultado aleatorio de 1 a `lados`
    const resultado = Math.floor(Math.random() * lados) + 1;
    const texto = `🎲 d${lados}: ${resultado}`;

    // Agregar el nuevo resultado al principio del historial
    setResultados(prev => [texto, ...prev]);

    // Enviar la tirada al servidor si el usuario está autenticado y hay una partida activa
    if (usuario?.id_usuario && idPartida) {
      const formData = new FormData();
      formData.append('id_partida', idPartida);
      formData.append('id_usuario', usuario.id_usuario.toString());
      formData.append('contenido', texto);

      try {
        await fetch('http://localhost:8000/nueva-tirada', {
          method: 'POST',
          body: formData,
        });
      } catch (error) {
        console.error('Error al enviar tirada al chat:', error);
      }
    }
  };

  return (
    <div className="barra-dados">
      {/* Botones para tirar dados */}
      <div className="botones-dados">
        {dados.map(d => (
          <button key={d} onClick={() => tirarDado(d)}>d{d}</button>
        ))}
        <button>...</button> {/* Botón reservado para más opciones futuras */}
      </div>

      {/* Mostrar los últimos 5 resultados de tiradas */}
      <div className="resultados-dados">
        {resultados.slice(0, 5).map((res, idx) => (
          <div key={idx}>{res}</div>
        ))}
      </div>
    </div>
  );
};

export default BarraDados;
