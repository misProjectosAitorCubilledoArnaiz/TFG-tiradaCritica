import React from 'react';
import SidebarPartida from '../components/sidebarpartida/SidebarPartida';

const PaginaPartida: React.FC = () => {
  return (
    <div>
      <h1>Estás dentro de una partida</h1>
      <SidebarPartida />
    </div>
  );
};

export default PaginaPartida;