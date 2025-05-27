import React, { useState } from 'react';
import './FichaPersonaje.css';

type Props = {
  onGuardar: (formData: FormData) => void;
};

const FichaPersonaje: React.FC<Props> = ({ onGuardar }) => {
  const [nombre, setNombre] = useState('');
  const [clase, setClase] = useState('');
  const [raza, setRaza] = useState('');
  const [nivel, setNivel] = useState(1);
  const [descripcion, setDescripcion] = useState('');

  const [fuerza, setFuerza] = useState(10);
  const [destreza, setDestreza] = useState(10);
  const [constitucion, setConstitucion] = useState(10);
  const [inteligencia, setInteligencia] = useState(10);
  const [sabiduria, setSabiduria] = useState(10);
  const [carisma, setCarisma] = useState(10);

  const [ac, setAC] = useState(10);
  const [vidaMax, setVidaMax] = useState(10);
  const [vidaActual, setVidaActual] = useState(10);
  const [iniciativa, setIniciativa] = useState(0);

  const handleGuardar = () => {
  const formData = new FormData();
  formData.append("nombre", nombre);
  formData.append("clase", clase);
  formData.append("nivel", nivel.toString());

  const fichaCompleta = {
    raza,
    descripcion,
    atributos: {
      fuerza,
      destreza,
      constitucion,
      inteligencia,
      sabiduria,
      carisma,
    },
    combate: {
      ac,
      vidaMax,
      vidaActual,
      iniciativa,
    },
    rasgos: "" // aquí puedes agregar un textarea para esto si lo deseas
  };

  formData.append("ficha_json", JSON.stringify(fichaCompleta));

  onGuardar(formData);
};

  return (
    <div className="ficha-container">
      <div className="ficha">
        <h1>Ficha de Personaje</h1>
        <div className="campo">
          <label>Nombre</label>
          <input value={nombre} onChange={e => setNombre(e.target.value)} />
        </div>
        <div className="campo">
          <label>Clase</label>
          <input value={clase} onChange={e => setClase(e.target.value)} />
        </div>
        <div className="campo">
          <label>Raza</label>
          <input value={raza} onChange={e => setRaza(e.target.value)} />
        </div>
        <div className="campo">
          <label>Nivel</label>
          <input type="number" min={1} value={nivel} onChange={e => setNivel(Number(e.target.value))} />
        </div>
        <div className="campo">
          <label>Descripción</label>
          <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={4} />
        </div>

        <h2>Atributos</h2>
        <div className="campo"><label>Fuerza</label><input type="number" value={fuerza} onChange={e => setFuerza(Number(e.target.value))} /></div>
        <div className="campo"><label>Destreza</label><input type="number" value={destreza} onChange={e => setDestreza(Number(e.target.value))} /></div>
        <div className="campo"><label>Constitución</label><input type="number" value={constitucion} onChange={e => setConstitucion(Number(e.target.value))} /></div>
        <div className="campo"><label>Inteligencia</label><input type="number" value={inteligencia} onChange={e => setInteligencia(Number(e.target.value))} /></div>
        <div className="campo"><label>Sabiduría</label><input type="number" value={sabiduria} onChange={e => setSabiduria(Number(e.target.value))} /></div>
        <div className="campo"><label>Carisma</label><input type="number" value={carisma} onChange={e => setCarisma(Number(e.target.value))} /></div>

        <h2>Combate</h2>
        <div className="campo"><label>Clase de Armadura (AC)</label><input type="number" value={ac} onChange={e => setAC(Number(e.target.value))} /></div>
        <div className="campo"><label>Vida Máxima</label><input type="number" value={vidaMax} onChange={e => setVidaMax(Number(e.target.value))} /></div>
        <div className="campo"><label>Vida Actual</label><input type="number" value={vidaActual} onChange={e => setVidaActual(Number(e.target.value))} /></div>
        <div className="campo"><label>Iniciativa</label><input type="number" value={iniciativa} onChange={e => setIniciativa(Number(e.target.value))} /></div>

        <button className="btn-guardar" onClick={handleGuardar}>💾 Guardar Ficha</button>
      </div>
    </div>
  );
};

export default FichaPersonaje;