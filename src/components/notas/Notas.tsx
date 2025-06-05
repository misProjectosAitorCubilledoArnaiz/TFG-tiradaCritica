import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { useParams } from 'react-router-dom';

Modal.setAppElement('#root');

type Nota = {
  id: number;
  titulo: string;
  contenido: string;
};

const Notas: React.FC = () => {
  const { id: idPartida } = useParams();
  const [notas, setNotas] = useState<Nota[]>([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [notaActual, setNotaActual] = useState<Nota | null>(null);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');

  const cargarNotas = async () => {
    if (!idPartida) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/notas-de-partida?id_partida=${idPartida}`);
      const data = await res.json();
      setNotas(data);
    } catch (err) {
      console.error('Error al cargar notas:', err);
    }
  };

  const guardarNota = async () => {
    if (!idPartida) return;
    try {
      const formData = new FormData();
      formData.append('id_partida', idPartida);
      formData.append('titulo', titulo);
      formData.append('contenido', contenido);

      const res = await fetch('http://127.0.0.1:8000/crear-nota', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        cerrarModal();
        cargarNotas();
      } else {
        alert('Error al guardar nota');
      }
    } catch (err) {
      console.error('Error al guardar nota:', err);
    }
  };

  const eliminarNota = async () => {
    if (!notaActual) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/eliminar-nota?id=${notaActual.id}`, {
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

  const abrirModalCrear = () => {
    setNotaActual(null);
    setTitulo('');
    setContenido('');
    setModalIsOpen(true);
  };

  const abrirModalEditar = (nota: Nota) => {
    setNotaActual(nota);
    setTitulo(nota.titulo);
    setContenido(nota.contenido);
    setModalIsOpen(true);
  };

  const cerrarModal = () => setModalIsOpen(false);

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

      <Modal isOpen={modalIsOpen} onRequestClose={cerrarModal} contentLabel="Nota" style={{
        content: {
          top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '400px'
        }
      }}>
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
