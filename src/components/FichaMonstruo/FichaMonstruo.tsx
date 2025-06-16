import React, { useEffect, useState } from 'react';
import './FichaMonstruo.css';

// Interfaz que define la estructura del objeto Monstruo
interface Monstruo {
  id_monstruo: number;
  nombre: string;
  descripcion: string;
  estadisticas: string;
  imagen?: string;
}

// Props que recibe el componente
interface Props {
  onGuardar: (formData: FormData) => void;  // Función que se llama al guardar
  onCancelar?: () => void;                  // Función que se llama al cancelar (opcional)
  datosIniciales?: Monstruo | null;         // Datos del monstruo a editar, si aplica
}

const FichaMonstruo: React.FC<Props> = ({ onGuardar, onCancelar, datosIniciales }) => {
  // Estados para los campos del formulario
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);

  // Estadísticas básicas
  const [hp, setHp] = useState(10);
  const [ataque, setAtaque] = useState(5);
  const [defensa, setDefensa] = useState(5);

  // Atributos
  const [fuerza, setFuerza] = useState(10);
  const [destreza, setDestreza] = useState(10);
  const [constitucion, setConstitucion] = useState(10);
  const [sabiduria, setSabiduria] = useState(10);
  const [inteligencia, setInteligencia] = useState(10);
  const [carisma, setCarisma] = useState(10);
  const [habilidades, setHabilidades] = useState('');

  // Cargar datos iniciales al montar o actualizar el componente (modo edición)
  useEffect(() => {
    if (datosIniciales) {
      setNombre(datosIniciales.nombre || '');
      setDescripcion(datosIniciales.descripcion || '');

      // Parsear el campo estadisticas que viene como string JSON
      const stats = JSON.parse(datosIniciales.estadisticas || '{}');
      setHp(stats.hp ?? 10);
      setAtaque(stats.ataque ?? 5);
      setDefensa(stats.defensa ?? 5);
      setFuerza(stats.fuerza ?? 10);
      setDestreza(stats.destreza ?? 10);
      setConstitucion(stats.constitucion ?? 10);
      setSabiduria(stats.sabiduria ?? 10);
      setInteligencia(stats.inteligencia ?? 10);
      setCarisma(stats.carisma ?? 10);
      setHabilidades(stats.habilidades ?? '');
    }
  }, [datosIniciales]);

  // Función que se ejecuta al hacer clic en "Guardar Monstruo"
  const handleGuardar = () => {
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);
    if (imagen) formData.append('imagen', imagen); // Añadir imagen solo si existe

    // Empaquetar todas las estadísticas como un JSON
    const estadisticas = {
      hp,
      ataque,
      defensa,
      fuerza,
      destreza,
      constitucion,
      sabiduria,
      inteligencia,
      carisma,
      habilidades
    };

    formData.append('estadisticas', JSON.stringify(estadisticas));
    onGuardar(formData); // Llamar a la función externa con los datos listos
  };

  return (
    <div className="ficha-container">
      <div className="ficha">
        <h1>{datosIniciales ? 'Editar Ficha de Monstruo' : 'Crear Ficha de Monstruo'}</h1>

        {/* Campos del formulario */}
        <div className="campo">
          <label>Nombre</label>
          <input value={nombre} onChange={e => setNombre(e.target.value)} />
        </div>

        <div className="campo">
          <label>Descripción</label>
          <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={4} />
        </div>

        <div className="campo">
          <label>Imagen</label>
          <input type="file" onChange={e => setImagen(e.target.files?.[0] || null)} />
        </div>

        <h2>Estadísticas</h2>
        <div className="campo"><label>HP</label><input type="number" value={hp} onChange={e => setHp(Number(e.target.value))} /></div>
        <div className="campo"><label>Ataque</label><input type="number" value={ataque} onChange={e => setAtaque(Number(e.target.value))} /></div>
        <div className="campo"><label>Defensa</label><input type="number" value={defensa} onChange={e => setDefensa(Number(e.target.value))} /></div>

        <h3>Atributos</h3>
        <div className="campo"><label>Fuerza</label><input type="number" value={fuerza} onChange={e => setFuerza(Number(e.target.value))} /></div>
        <div className="campo"><label>Destreza</label><input type="number" value={destreza} onChange={e => setDestreza(Number(e.target.value))} /></div>
        <div className="campo"><label>Constitución</label><input type="number" value={constitucion} onChange={e => setConstitucion(Number(e.target.value))} /></div>
        <div className="campo"><label>Sabiduría</label><input type="number" value={sabiduria} onChange={e => setSabiduria(Number(e.target.value))} /></div>
        <div className="campo"><label>Inteligencia</label><input type="number" value={inteligencia} onChange={e => setInteligencia(Number(e.target.value))} /></div>
        <div className="campo"><label>Carisma</label><input type="number" value={carisma} onChange={e => setCarisma(Number(e.target.value))} /></div>

        <div className="campo">
          <label>Habilidades</label>
          <textarea value={habilidades} onChange={e => setHabilidades(e.target.value)} rows={3} />
        </div>

        {/* Botones de acción */}
        <div className="botones">
          <button className="btn-guardar" onClick={handleGuardar}>💾 Guardar Monstruo</button>
          {onCancelar && (
            <button className="btn-cancelar" onClick={onCancelar}>❌ Cancelar</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FichaMonstruo;
