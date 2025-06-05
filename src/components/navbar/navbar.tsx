import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './navbar.styles.css';
import { useAuth } from '../../context/AuthContex';

const Navbar: React.FC = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const handleAvatarClick = () => {
    navigate('/perfil');
  };

  return (
    <nav className="navbar">
      <div className="navbar-logo">🎲 Tirada Critica</div>
      <ul className="navbar-links">
        <li><Link to="/">Inicio</Link></li>
        <li><Link to="/tablon">Tablón de Partidas</Link></li>

        {usuario && (
          <>
            <li><Link to="/mis-partidas">Mis Partidas</Link></li>
            <li><Link to="/crear-partida">Crear Partida</Link></li>
            <li><Link to="/mis-personajes">Mis Personajes</Link></li>
            <li><Link to="/perfil">Perfil</Link></li>
          </>
        )}

        {usuario?.esAdmin && (
          <>
            <li><Link to="/monstruos">Monstruos</Link></li>
            <li><Link to="/ajustes">Ajustes</Link></li>
          </>
        )}

        {!usuario ? (
          <>
            <li><Link to="/login">Iniciar Sesión</Link></li>
            <li><Link to="/registro">Registrarse</Link></li>
          </>
        ) : (
          <>
            <li><button onClick={logout} className="logout-btn">Cerrar sesión</button></li>
            
            <li className="avatar-container">
              <img src={usuario.avatar_url} alt="avatar" className="navbar-avatar" />
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
