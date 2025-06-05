import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/navbar/navbar';
import { Home, Login, Tablon } from './pages';
import Perfil from './pages/Perfil'; 
import MisPartidas from './pages/MisPartidas';
import Registro from './pages/Registro';
import ReestablecerContrasena from './pages/ReestablecerContrasena';
import CrearPartida from './pages/CrearPartida';
import PaginaPartida from './pages/PaginaPartida';
import MisPersonajes from './pages/MisPersonajes'
import Monstruos from './pages/Monstruos';



const App: React.FC = () => {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tablon" element={<Tablon />} />
        <Route path="/login" element={<Login />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/mis-partidas" element={<MisPartidas />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/monstruos" element={<Monstruos />} />
        <Route path="/reestablecer-contrasena/:token" element={<ReestablecerContrasena />} />
        <Route path="/crear-partida" element={<CrearPartida />} />
        <Route path="/partida/:id" element={<PaginaPartida />} />
        <Route path="/mis-personajes" element={<MisPersonajes />} />
      </Routes>
    </Router>
  );
};

export default App;