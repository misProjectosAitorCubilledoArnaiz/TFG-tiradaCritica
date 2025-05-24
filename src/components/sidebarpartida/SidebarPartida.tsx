// src/components/partida/SidebarPartida.tsx

import React, { useState } from 'react';
import './SidebarPartida.css';
import Notas from '../notas/Notas';

const pestañas = ['Personajes', 'Monstruos', 'Notas', 'Chat'];

const SidebarPartida: React.FC = () => {
  const [abierto, setAbierto] = useState(false);
  const [pestanaActiva, setPestanaActiva] = useState('Personajes');

  return (
    <div>
      <button className="toggle-btn" onClick={() => setAbierto(!abierto)}>
        {abierto ? 'Cerrar Panel' : 'Abrir Panel'}
      </button>

      <div className={`sidebar ${abierto ? 'abierto' : ''}`}>
        <div className="tabs">
          {pestañas.map((pestana) => (
            <button
              key={pestana}
              className={`tab ${pestana === pestanaActiva ? 'activa' : ''}`}
              onClick={() => setPestanaActiva(pestana)}
            >
              {pestana}
            </button>
          ))}
        </div>

        <div className="contenido">
          {pestanaActiva === 'Notas' && <Notas />}
          {pestanaActiva === 'Personajes' && <p>Contenido de "Personajes"</p>}
          {pestanaActiva === 'Monstruos' && <p>Contenido de "Monstruos"</p>}
          {pestanaActiva === 'Chat' && <p>Contenido de "Chat"</p>}
        </div>
      </div>
    </div>
  );
};

export default SidebarPartida;
