import React from 'react';
import SidebarPartida from '../components/sidebarpartida/SidebarPartida';
import BarraDados from '../components/BarraDados/BarraDados';

const PaginaPartida: React.FC = () => {
  return (
    <div style={{ display: 'flex' }}>
      <BarraDados />
      <div style={{ flexGrow: 1 }}>
        <SidebarPartida />
      </div>
    </div>
  );
};

export default PaginaPartida;
