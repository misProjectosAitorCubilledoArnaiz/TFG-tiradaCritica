import React from 'react';
import './FichaPersonaje.css'; // Usa mismo estilo que FichaPersonaje

type DatosPersonaje = {
  nombre: string;
  clase: string;
  nivel: number;
  raza?: string;
  descripcion?: string;
  atributos: Record<string, number>;
  combate: {
    ac: number;
    vidaMax: number;
    vidaActual: number;
    iniciativa: number;
  };
  rasgos?: string;
};

const FichaVisual = ({ datos }: { datos: DatosPersonaje }) => (
  <div className="ficha">
    <h1>{datos.nombre}</h1>
    <p><strong>Clase:</strong> {datos.clase} | <strong>Nivel:</strong> {datos.nivel}</p>
    {datos.raza && <p><strong>Raza:</strong> {datos.raza}</p>}

    <h2>Atributos</h2>
    <ul>
      {Object.entries(datos.atributos).map(([key, value]) => (
        <li key={key}>
          <strong>{key.toUpperCase()}:</strong> {value}
        </li>
      ))}
    </ul>

    <h2>Combate</h2>
    <p>
      <strong>AC:</strong> {datos.combate.ac} |{' '}
      <strong>Vida:</strong> {datos.combate.vidaActual}/{datos.combate.vidaMax} |{' '}
      <strong>Iniciativa:</strong> {datos.combate.iniciativa}
    </p>

    {datos.descripcion && (
      <>
        <h2>Descripción</h2>
        <p>{datos.descripcion}</p>
      </>
    )}

    {datos.rasgos && (
      <>
        <h2>Rasgos</h2>
        <p>{datos.rasgos}</p>
      </>
    )}
  </div>
);

export default FichaVisual;
