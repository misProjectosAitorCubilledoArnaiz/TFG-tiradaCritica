import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { useParams } from 'react-router-dom';
import { API_BASE_URL } from '../../config';

Modal.setAppElement('#root');

// Tipo de dato para representar una nota
type Nota = {
  id: number;
  titulo: string;
  contenido: string;
};

const Notas: React.FC = () => {
  const { id: idPartida } = useParams(); // ID de la partida desde la URL
  const [notas, setNotas] = useState<Nota[]>([]); // Lista de notas cargadas
  const [modalIsOpen, setModalIsOpen] = useState(false); // Controla si el modal está abierto
  const [notaActual, setNotaActual] = useState<Nota | null>(null); // Nota en edición (si aplica)
  const [titulo, setTitulo] = useState(''); // Valor del campo título
  const [contenido, setContenido] = useState(''); // Valor del campo contenido

  // Carga todas las notas de la partida desde el backend
  const cargarNotas = async () => {
    if (!idPartida) return;
    try {
      const res = await fetch(`${API_BASE_URL}/notas-de-partida?id_partida=${idPartida}`);
      const data = await res.json();
      setNotas(data);
    } catch (err) {
      console.error('Error al cargar notas:', err);
    }
  };

  // Guarda una nueva nota o edita una existente
  const guardarNota = async () => {
    if (!idPartida) return;
    try {
      const formData = new FormData();
      formData.append('id_partida', idPartida);
      formData.append('titulo', titulo);
      formData.append('contenido', contenido);

      const res = await fetch(`${API_BASE_URL}/crear-nota`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        cerrarModal();
        cargarNotas(); // Recargar lista tras guardar
      } else {
        alert('Error al guardar nota');
      }
    } catch (err) {
      console.error('Error al guardar nota:', err);
    }
  };

  // Elimina la nota actualmente abierta en el modal
  const eliminarNota = async () => {
    if (!notaActual) return;
    try {
      const res = await fetch(`${API_BASE_URL}/eliminar-nota?id=${notaActual.id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        cerrarModal();
        cargarNotas();
      } else {
        alert('Error al eliminar la nota');
      }
    } catch (err) {
      console.error('Error al eliminar la nota:', err);
    }
  };

  // Abre el modal para crear una nueva nota
  const abrirModalCrear = () => {
    setNotaActual(null);
    setTitulo('');
    setContenido('');
    setModalIsOpen(true);
  };

  // Abre el modal para editar una nota existente
  const abrirModalEditar = (nota: Nota) => {
    setNotaActual(nota);
    setTitulo(nota.titulo);
    setContenido(nota.contenido);
    setModalIsOpen(true);
  };

  // Cierra el modal
  const cerrarModal = () => setModalIsOpen(false);

  // Carga las notas cuando se monta el componente o cambia el ID de partida
  useEffect(() => {
    cargarNotas();
  }, [idPartida]);

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Notas</h2>
      <button onClick={abrirModalCrear}>Crear Nota</button>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {notas.map(nota => (
          <li
            key={nota.id}
            style={{ cursor: 'pointer', margin: '0.5rem 0' }}
            onClick={() => abrirModalEditar(nota)}
          >
            <span style={{ marginRight: '0.5rem' }}>📝</span>
            {nota.titulo}
          </li>
        ))}
      </ul>

      <Modal
        isOpen={modalIsOpen}
        onRequestClose={cerrarModal}
        contentLabel="Nota"
        style={{
          content: {
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '400px'
          }
        }}
      >
        <h2>{notaActual ? 'Editar Nota' : 'Nueva Nota'}</h2>
        <form onSubmit={e => { e.preventDefault(); guardarNota(); }}>
          <div>
            <label>Título:</label>
            <input
              type="text"
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              required
              style={{ width: '100%', marginBottom: '1rem' }}
            />
          </div>
          <div>
            <label>Contenido:</label>
            <textarea
              value={contenido}
              onChange={e => setContenido(e.target.value)}
              rows={10}
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
            <div>
              <button type="button" onClick={cerrarModal} style={{ marginRight: '0.5rem' }}>
                Cancelar
              </button>
              {notaActual && (
                <button type="button" onClick={eliminarNota} style={{ marginRight: '0.5rem', color: 'red' }}>
                  Eliminar
                </button>
              )}
            </div>
            <button type="submit">Guardar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Notas;
