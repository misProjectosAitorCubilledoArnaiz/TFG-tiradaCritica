import React from 'react';
import './Home.css';

const Home: React.FC = () => {
  return (
    <div className="home-container">
      <section className="home-section">
        <h2>Bienvenido a Tirada Crítica</h2>
        <p>
          En esta página podrás disfrutar de tus juegos de mesa favoritos, principalmente
          de rol. Descubre nuevas aventuras, encuentra grupos con tus mismos intereses y únete
          a campañas inolvidables.
        </p>
      </section>

      <section className="home-section">
        <h2>Información</h2>
        <p>
          Tirada Crítica es un punto de encuentro para los amantes del rol de mesa. Aquí podrás
          organizar partidas, conocer nuevos jugadores y compartir tus propias campañas
          o mundos de juego.
        </p>
      </section>

      <section className="home-section">
        <h2>Normas</h2>
        <p>
          Los administradores no imponen normas sobre cómo deben gestionarse las partidas.
          Cada grupo decide sus propias reglas, incluyendo a quién aceptar o expulsar.
          Sin embargo, está estrictamente prohibido el doxeo, el acoso, y otras conductas graves,
          siendo motivo de baneo permanente.
        </p>
      </section>

      <section className="home-section">
        <h2>Noticias</h2>
        <p>
          En futuras versiones, planeamos incorporar juegos de guerra de mesa, ampliando aún más
          la experiencia. También se habilitará una sección para que los usuarios propongan
          monstruos personalizados, los cuales podrán ser valorados por la comunidad y
          validados por los administradores.
        </p>
      </section>
    </div>
  );
};

export default Home;
