import React, { useState } from 'react';
import './BarraDados.css';
import { useAuth } from '../../context/AuthContex';
import { useParams } from 'react-router-dom';

const dados = [20, 12, 10, 8, 6, 4];

const BarraDados: React.FC = () => {
  const [resultados, setResultados] = useState<string[]>([]);
  const { usuario } = useAuth();
  const { id: idPartida } = useParams();

  const tirarDado = async (lados: number) => {
    const resultado = Math.floor(Math.random() * lados) + 1;
    const texto = `🎲 d${lados}: ${resultado}`;

    setResultados(prev => [texto, ...prev]);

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
      <div className="botones-dados">
        {dados.map(d => (
          <button key={d} onClick={() => tirarDado(d)}>d{d}</button>
        ))}
        <button>...</button>
      </div>
      <div className="resultados-dados">
        {resultados.slice(0, 5).map((res, idx) => (
          <div key={idx}>{res}</div>
        ))}
      </div>
    </div>
  );
};

export default BarraDados;
