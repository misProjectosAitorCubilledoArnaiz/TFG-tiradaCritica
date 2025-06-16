import React from 'react';
import SidebarPartida from '../components/sidebarpartida/SidebarPartida';
import BarraDados from '../components/BarraDados/BarraDados';
import TableroGrid from '../components/TableroGrid/TableroGrid';

const PaginaPartida: React.FC = () => {
  return (
    <div style={{ display: 'flex' }}>
      <BarraDados />
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'row' }}>
        <div style={{ flex: 1 }}>
          <TableroGrid />
        </div>
        <div style={{ width: 300 }}>
          <SidebarPartida />
        </div>
      </div>
    </div>
  );
};

export default PaginaPartida;
