import './FichaPersonaje.css'; 

// Tipo que define la estructura de los datos del personaje
type DatosPersonaje = {
  nombre: string;
  clase: string;
  nivel: number;
  raza?: string;
  descripcion?: string;
  atributos: Record<string, number>; // Atributos como fuerza, destreza, etc.
  combate: {
    ac: number;              // Clase de armadura
    vidaMax: number;         // Vida máxima
    vidaActual: number;      // Vida actual
    iniciativa: number;      // Modificador de iniciativa
  };
  rasgos?: string; // Rasgos especiales opcionales
};

// Componente que muestra de forma visual la ficha de un personaje
const FichaVisual = ({ datos }: { datos: DatosPersonaje }) => (
  <div className="ficha">
    <h1>{datos.nombre}</h1>
    
    {/* Muestra la clase y el nivel del personaje */}
    <p><strong>Clase:</strong> {datos.clase} | <strong>Nivel:</strong> {datos.nivel}</p>

    {/* Muestra la raza si está definida */}
    {datos.raza && <p><strong>Raza:</strong> {datos.raza}</p>}

    {/* Sección de atributos */}
    <h2>Atributos</h2>
    <ul>
      {Object.entries(datos.atributos).map(([key, value]) => (
        <li key={key}>
          <strong>{key.toUpperCase()}:</strong> {value}
        </li>
      ))}
    </ul>

    {/* Sección de estadísticas de combate */}
    <h2>Combate</h2>
    <p>
      <strong>AC:</strong> {datos.combate.ac} |{' '}
      <strong>Vida:</strong> {datos.combate.vidaActual}/{datos.combate.vidaMax} |{' '}
      <strong>Iniciativa:</strong> {datos.combate.iniciativa}
    </p>

    {/* Descripción del personaje, si existe */}
    {datos.descripcion && (
      <>
        <h2>Descripción</h2>
        <p>{datos.descripcion}</p>
      </>
    )}

    {/* Rasgos especiales, si existen */}
    {datos.rasgos && (
      <>
        <h2>Rasgos</h2>
        <p>{datos.rasgos}</p>
      </>
    )}
  </div>
);

export default FichaVisual;
