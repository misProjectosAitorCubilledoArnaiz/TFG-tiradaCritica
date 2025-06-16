import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './navbar.styles.css';
import { useAuth } from '../../context/AuthContex';

const Navbar: React.FC = () => {
  const { usuario, logout } = useAuth(); // Obtiene el usuario autenticado y función de logout
  const navigate = useNavigate(); // Hook para navegar programáticamente

  // Redirige al perfil al hacer clic en el avatar
  const handleAvatarClick = () => {
    navigate('/perfil');
  };

  return (
    <nav className="navbar">
      {/* Logo de la app alineado a la izquierda */}
      <div className="navbar-logo">🎲 Tirada Critica</div>

      {/* Contenedor del centro: enlaces de navegación */}
      <div className="navbar-center">
        <ul className="navbar-links">
          {/* Enlaces visibles para todos los usuarios */}
          <li><Link to="/">Inicio</Link></li>
          <li><Link to="/tablon">Tablón de Partidas</Link></li>

          {/* Enlaces visibles solo para usuarios autenticados */}
          {usuario && (
            <>
              <li><Link to="/mis-partidas">Mis Partidas</Link></li>
              <li><Link to="/crear-partida">Crear Partida</Link></li>
              <li><Link to="/mis-personajes">Mis Personajes</Link></li>
              <li><Link to="/perfil">Perfil</Link></li>
            </>
          )}

          {/* Enlaces solo para administradores */}
          {usuario?.esAdmin && (
            <>
              <li><Link to="/monstruos">Monstruos</Link></li>
              <li><Link to="/ajustes">Ajustes</Link></li>
            </>
          )}

          {/* Mostrar login o logout según si hay usuario autenticado */}
          {!usuario ? (
            <>
              <li><Link to="/login">Iniciar Sesión</Link></li>
              <li><Link to="/registro">Registrarse</Link></li>
            </>
          ) : (
            <li className="navbar-user-section">
              <button onClick={logout} className="logout-btn">Cerrar sesión</button>
              <img
                src={usuario.avatar_url}
                alt="avatar"
                className="navbar-avatar"
                onClick={handleAvatarClick}
              />
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
