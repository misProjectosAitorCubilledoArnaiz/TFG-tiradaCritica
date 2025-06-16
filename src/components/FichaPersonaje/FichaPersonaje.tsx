import React, { useEffect, useState } from 'react';
import './FichaPersonaje.css';
import { useAuth } from '../../context/AuthContex';

// Props que recibe el componente FichaPersonaje
type Props = {
  onGuardar: (formData: FormData, modoEdicion?: boolean, idPersonaje?: number) => void;
  onCancelar?: () => void;
  datosIniciales?: any; // Datos para rellenar en modo edición
  modoEdicion?: boolean; // Indica si se está editando o creando
  idPersonaje?: number;  // ID del personaje a editar (si aplica)
};

const FichaPersonaje: React.FC<Props> = ({
  onGuardar,
  onCancelar,
  datosIniciales,
  modoEdicion,
  idPersonaje
}) => {
  // Estados para los datos generales del personaje
  const [nombre, setNombre] = useState('');
  const [clase, setClase] = useState('');
  const [raza, setRaza] = useState('');
  const [nivel, setNivel] = useState(1);
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);

  // Atributos del personaje
  const [fuerza, setFuerza] = useState(10);
  const [destreza, setDestreza] = useState(10);
  const [constitucion, setConstitucion] = useState(10);
  const [inteligencia, setInteligencia] = useState(10);
  const [sabiduria, setSabiduria] = useState(10);
  const [carisma, setCarisma] = useState(10);

  // Estadísticas de combate
  const [ac, setAC] = useState(10);
  const [vidaMax, setVidaMax] = useState(10);
  const [vidaActual, setVidaActual] = useState(10);
  const [iniciativa, setIniciativa] = useState(0);

  const { usuario } = useAuth(); // Obtener el usuario autenticado

  // Si se reciben datosIniciales (modo edición), se rellenan los campos
  useEffect(() => {
    if (datosIniciales) {
      setNombre(datosIniciales.nombre || '');
      setClase(datosIniciales.clase || '');
      setRaza(datosIniciales.raza || '');
      setNivel(datosIniciales.nivel || 1);
      setDescripcion(datosIniciales.descripcion || '');

      setFuerza(datosIniciales.atributos?.fuerza ?? 10);
      setDestreza(datosIniciales.atributos?.destreza ?? 10);
      setConstitucion(datosIniciales.atributos?.constitucion ?? 10);
      setInteligencia(datosIniciales.atributos?.inteligencia ?? 10);
      setSabiduria(datosIniciales.atributos?.sabiduria ?? 10);
      setCarisma(datosIniciales.atributos?.carisma ?? 10);

      setAC(datosIniciales.combate?.ac ?? 10);
      setVidaMax(datosIniciales.combate?.vidaMax ?? 10);
      setVidaActual(datosIniciales.combate?.vidaActual ?? 10);
      setIniciativa(datosIniciales.combate?.iniciativa ?? 0);
    }
  }, [datosIniciales]);

  // Maneja la carga y vista previa de una imagen seleccionada
  const handleImagenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImagen(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setVistaPrevia(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setVistaPrevia(null);
    }
  };

  // Envía los datos del formulario en un FormData al handler externo
  const handleGuardar = () => {
    if (!usuario?.email) {
      alert("Debes iniciar sesión para crear un personaje.");
      return;
    }

    const formData = new FormData();
    formData.append("email", usuario.email);
    formData.append("nombre", nombre);
    formData.append("clase", clase);
    formData.append("nivel", nivel.toString());
    if (imagen) formData.append("imagen", imagen);

    // JSON que agrupa toda la ficha adicional del personaje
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
      rasgos: "" // Campo reservado para futuros rasgos especiales
    };

    formData.append("ficha_json", JSON.stringify(fichaCompleta));

    // Ejecutar el guardado con los datos recolectados
    onGuardar(formData, modoEdicion, idPersonaje);
  };

  return (
    <div className="ficha-container">
      <div className="ficha">
        <h1>{modoEdicion ? 'Editar Ficha de Personaje' : 'Crear Ficha de Personaje'}</h1>

        {/* Campos de datos generales */}
        <div className="campo"><label>Nombre</label><input value={nombre} onChange={e => setNombre(e.target.value)} /></div>
        <div className="campo"><label>Clase</label><input value={clase} onChange={e => setClase(e.target.value)} /></div>
        <div className="campo"><label>Raza</label><input value={raza} onChange={e => setRaza(e.target.value)} /></div>
        <div className="campo"><label>Nivel</label><input type="number" min={1} value={nivel} onChange={e => setNivel(Number(e.target.value))} /></div>
        <div className="campo"><label>Descripción</label><textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={4} /></div>

        {/* Imagen del personaje */}
        <div className="campo">
          <label>Imagen del personaje</label>
          <input type="file" accept="image/*" onChange={handleImagenChange} />
          {vistaPrevia && <img src={vistaPrevia} alt="Vista previa" style={{ width: 100, marginTop: '0.5rem' }} />}
        </div>

        {/* Sección de atributos */}
        <h2>Atributos</h2>
        <div className="campo"><label>Fuerza</label><input type="number" value={fuerza} onChange={e => setFuerza(Number(e.target.value))} /></div>
        <div className="campo"><label>Destreza</label><input type="number" value={destreza} onChange={e => setDestreza(Number(e.target.value))} /></div>
        <div className="campo"><label>Constitución</label><input type="number" value={constitucion} onChange={e => setConstitucion(Number(e.target.value))} /></div>
        <div className="campo"><label>Inteligencia</label><input type="number" value={inteligencia} onChange={e => setInteligencia(Number(e.target.value))} /></div>
        <div className="campo"><label>Sabiduría</label><input type="number" value={sabiduria} onChange={e => setSabiduria(Number(e.target.value))} /></div>
        <div className="campo"><label>Carisma</label><input type="number" value={carisma} onChange={e => setCarisma(Number(e.target.value))} /></div>

        {/* Sección de estadísticas de combate */}
        <h2>Combate</h2>
        <div className="campo"><label>Clase de Armadura (AC)</label><input type="number" value={ac} onChange={e => setAC(Number(e.target.value))} /></div>
        <div className="campo"><label>Vida Máxima</label><input type="number" value={vidaMax} onChange={e => setVidaMax(Number(e.target.value))} /></div>
        <div className="campo"><label>Vida Actual</label><input type="number" value={vidaActual} onChange={e => setVidaActual(Number(e.target.value))} /></div>
        <div className="campo"><label>Iniciativa</label><input type="number" value={iniciativa} onChange={e => setIniciativa(Number(e.target.value))} /></div>

        {/* Botones de acción */}
        <div className="botones">
          <button className="btn-guardar" onClick={handleGuardar}>💾 Guardar Ficha</button>
          {onCancelar && (
            <button className="btn-cancelar" onClick={onCancelar}>❌ Cancelar</button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FichaPersonaje;
