import React, { useEffect, useState } from 'react';
import './SidebarPartida.css';
import Notas from '../notas/Notas';
import FichaPersonaje from '../FichaPersonaje/FichaPersonaje';
import FichaMonstruo from '../FichaMonstruo/FichaMonstruo';
import { useAuth } from '../../context/AuthContex';
import { useParams } from 'react-router-dom';
import ChatPartida from '../ChatPartida/ChatPartida';
import { io } from 'socket.io-client';

const pestañas = ['Personajes', 'Monstruos', 'Notas', 'Chat'];
const socket = io('http://localhost:8000');

const SidebarPartida: React.FC = () => {
  const { usuario } = useAuth();
  const { id: idPartida } = useParams();

  const [abierto, setAbierto] = useState(false);
  const [pestanaActiva, setPestanaActiva] = useState('Personajes');
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [personajesPropios, setPersonajesPropios] = useState<any[]>([]);
  const [personajesEnPartida, setPersonajesEnPartida] = useState<any[]>([]);
  const [personajeInicial, setPersonajeInicial] = useState<any | null>(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idPersonaje, setIdPersonaje] = useState<number | null>(null);

  const [monstruosDisponibles, setMonstruosDisponibles] = useState<any[]>([]);
  const [monstruosEnPartida, setMonstruosEnPartida] = useState<any[]>([]);
  const [mostrarFichaMonstruo, setMostrarFichaMonstruo] = useState<any | null>(null);

  const email = usuario?.email;

  const cargarPersonajesPropios = async () => {
    if (!email) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/mis-personajes?email=${email}`);
      const data = await res.json();
      setPersonajesPropios(data);
    } catch (err) {
      console.error("Error al cargar personajes del usuario", err);
    }
  };

  const cargarPersonajesDePartida = async () => {
    if (!idPartida) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/personajes-de-partida?id_partida=${idPartida}`);
      const data = await res.json();
      setPersonajesEnPartida(data);
    } catch (err) {
      console.error("Error al cargar personajes de la partida", err);
    }
  };

  const cargarMonstruos = async () => {
    if (!idPartida) return;
    try {
      const resTodos = await fetch('http://localhost:8000/monstruos');
      const todos = await resTodos.json();

      const resAsignados = await fetch(`http://localhost:8000/monstruos-de-partida?id_partida=${idPartida}`);
      const asignados = await resAsignados.json();

      const asignadosIds = new Set(asignados.map((m: any) => m.id_monstruo));
      const disponibles = todos.filter((m: any) => !asignadosIds.has(m.id_monstruo));

      setMonstruosDisponibles(disponibles);
      setMonstruosEnPartida(asignados);
    } catch (err) {
      console.error("Error al cargar monstruos", err);
    }
  };

  const handleGuardarPersonaje = async (formData: FormData, modoEdicion?: boolean, idPersonaje?: number) => {
    if (!idPartida || !email) return;

    if (modoEdicion && idPersonaje) {
      formData.append("id_personaje", idPersonaje.toString());
      try {
        const res = await fetch("http://localhost:8000/actualizar-personaje", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          setMostrarFormulario(false);
          setPersonajeInicial(null);
          setModoEdicion(false);
          setIdPersonaje(null);
          cargarPersonajesDePartida();
        }
      } catch (err) {
        console.error("Error al actualizar personaje", err);
      }
    } else {
      formData.append("id_partida", idPartida);
      formData.append("email", email);
      try {
        const res = await fetch("http://localhost:8000/crear-y-asignar-personaje", {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const nuevo = await res.json();
          socket.emit('nuevo-token', {
            id: `pj-${nuevo.id_personaje}`,
            nombre: nuevo.nombre,
            imagen: `http://localhost:8000/personaje/${nuevo.id_personaje}/imagen`,
            x: 0,
            y: 0,
            id_partida: idPartida
          });
          setMostrarFormulario(false);
          setPersonajeInicial(null);
          setModoEdicion(false);
          setIdPersonaje(null);
          cargarPersonajesDePartida();
        }
      } catch (err) {
        console.error("Error al guardar personaje en partida", err);
      }
    }
  };

  const importarPersonaje = async (p: any) => {
    try {
      const ficha = p.ficha_json ? JSON.parse(p.ficha_json) : {};
      const datos = {
        nombre: p.nombre,
        clase: p.clase,
        nivel: p.nivel,
        ...ficha,
      };
      setPersonajeInicial(datos);
      setModoEdicion(false);
      setIdPersonaje(null);
      setMostrarFormulario(true);
    } catch (err) {
      console.error("Error al importar personaje:", err);
    }
  };

  const importarMonstruo = async (id_monstruo: number) => {
    if (!idPartida) return;
    try {
      const formData = new FormData();
      formData.append('id_partida', idPartida.toString());
      formData.append('id_monstruo', id_monstruo.toString());

      const res = await fetch("http://localhost:8000/asignar-monstruo-a-partida", {
        method: "POST",
        body: formData
      });

      if (res.ok) {
        const nuevo = await res.json();
        socket.emit('nuevo-token', {
          id: `mon-${nuevo.id_monstruo}`,
          nombre: nuevo.nombre,
          imagen: `http://localhost:8000/monstruo/${nuevo.id_monstruo}/imagen`,
          x: 0,
          y: 0,
          id_partida: idPartida
        });
        await cargarMonstruos();
      } else {
        const error = await res.json();
        alert(error.detail || "Error al importar monstruo");
      }
    } catch (err) {
      console.error("Error al importar monstruo", err);
    }
  };

  const editarPersonajeEnPartida = async (p: any) => {
    try {
      const ficha = p.ficha_json ? JSON.parse(p.ficha_json) : {};
      const datos = {
        nombre: p.nombre,
        clase: p.clase,
        nivel: p.nivel,
        ...ficha,
      };
      setPersonajeInicial(datos);
      setModoEdicion(true);
      setIdPersonaje(p.id_personaje);
      setMostrarFormulario(true);

      // Emitir token cuando se selecciona el personaje
      socket.emit('nuevo-token', {
        id: `pj-${p.id_personaje}`,
        nombre: p.nombre,
        imagen: `http://localhost:8000/personaje/${p.id_personaje}/imagen`,
        x: 0,
        y: 0,
        id_partida: idPartida
      });
    } catch (err) {
      console.error("Error al cargar personaje para editar:", err);
    }
  };

  useEffect(() => {
    if (abierto && pestanaActiva === 'Personajes') {
      cargarPersonajesPropios();
      cargarPersonajesDePartida();
    } else if (abierto && pestanaActiva === 'Monstruos') {
      cargarMonstruos();
    }
  }, [abierto, pestanaActiva]);

  return (
    <div>
      <button className="toggle-btn" onClick={() => setAbierto(!abierto)}>
        {abierto ? 'Cerrar Panel' : 'Abrir Panel'}
      </button>

      <div className={`sidebar ${abierto ? 'abierto' : ''}`}>
        <div className="tabs">
          {pestañas.map((pestana) => (
            <button
              key={pestana}
              className={`tab ${pestana === pestanaActiva ? 'activa' : ''}`}
              onClick={() => setPestanaActiva(pestana)}
            >
              {pestana}
            </button>
          ))}
        </div>

        <div className="contenido">
          {pestanaActiva === 'Personajes' && (
            <div>
              <button
                onClick={() => {
                  setMostrarFormulario(!mostrarFormulario);
                  setPersonajeInicial(null);
                  setModoEdicion(false);
                  setIdPersonaje(null);
                }}
              >
                {mostrarFormulario ? 'Cancelar' : 'Añadir Personaje'}
              </button>

              {mostrarFormulario && (
                <div className="modal-ficha">
                  <FichaPersonaje
                    onGuardar={handleGuardarPersonaje}
                    datosIniciales={personajeInicial}
                    modoEdicion={modoEdicion}
                    idPersonaje={idPersonaje ?? undefined}
                    onCancelar={() => {
                      setMostrarFormulario(false);
                      setPersonajeInicial(null);
                      setModoEdicion(false);
                      setIdPersonaje(null);
                    }}
                  />
                </div>
              )}

              {!mostrarFormulario && (
                <>
                  <h4>Importar personaje existente:</h4>
                  {personajesPropios.map(p => (
                    <div key={p.id_personaje} style={{ marginBottom: '0.5rem' }}>
                      <strong>{p.nombre}</strong> (Nivel {p.nivel}) - {p.clase}
                      <button
                        style={{ marginLeft: '0.5rem' }}
                        onClick={() => importarPersonaje(p)}
                      >
                        Importar
                      </button>
                    </div>
                  ))}
                </>
              )}

              <hr style={{ margin: '1rem 0' }} />

              <h4>Personajes en esta partida:</h4>
              {personajesEnPartida.map(p => (
                <button
                  key={p.id_personaje}
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    width: '100%',
                    textAlign: 'left',
                    background: '#222',
                    color: 'white',
                    border: '1px solid #444',
                    padding: '0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    socket.emit('nuevo-token', {
                      id: `pj-${p.id_personaje}`,
                      nombre: p.nombre,
                      imagen: `http://localhost:8000/personaje/${p.id_personaje}/imagen`,
                      x: 0,
                      y: 0,
                      id_partida: idPartida
                    });
                  }}
                >
                  <strong>{p.nombre}</strong> (Nivel {p.nivel}) - {p.clase}
                </button>
              ))}
            </div>
          )}

          {pestanaActiva === 'Monstruos' && (
            <div>
              <h4>Importar monstruo disponible:</h4>
              {monstruosDisponibles.map(m => (
                <div key={m.id_monstruo} style={{ marginBottom: '0.5rem' }}>
                  <strong>{m.nombre}</strong>
                  <button
                    style={{ marginLeft: '0.5rem' }}
                    onClick={() => importarMonstruo(m.id_monstruo)}
                  >
                    Importar
                  </button>
                </div>
              ))}

              <hr style={{ margin: '1rem 0' }} />

              <h4>Monstruos en esta partida:</h4>
              {monstruosEnPartida.map(m => (
                <button
                  key={`${m.id_monstruo}-${Math.random()}`}
                  style={{
                    display: 'block',
                    marginBottom: '0.5rem',
                    width: '100%',
                    textAlign: 'left',
                    background: '#222',
                    color: 'white',
                    border: '1px solid #444',
                    padding: '0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                  const uniqueId = `mon-${m.id_monstruo}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
                  socket.emit('nuevo-token', {
                    id: uniqueId,
                    nombre: m.nombre,
                    imagen: `http://localhost:8000/monstruo/${m.id_monstruo}/imagen?${Date.now()}`,
                    x: 0,
                    y: 0,
                    id_partida: idPartida
                  });
                }}
                >
                  <strong>{m.nombre}</strong>
                </button>
              ))}


              {mostrarFichaMonstruo && (
                <div className="modal-ficha">
                  <FichaMonstruo
                    datosIniciales={mostrarFichaMonstruo}
                    onGuardar={() => {}}
                    onCancelar={() => setMostrarFichaMonstruo(null)}
                  />
                </div>
              )}
            </div>
          )}

          {pestanaActiva === 'Notas' && <Notas />}
          {pestanaActiva === 'Chat' && <ChatPartida />}
        </div>
      </div>
    </div>
  );
};

export default SidebarPartida;
