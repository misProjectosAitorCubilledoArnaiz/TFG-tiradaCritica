// src/components/Notas.tsx
import React, { useState } from 'react';
import Modal from 'react-modal';
import { FaRegFileAlt } from 'react-icons/fa';


Modal.setAppElement('#root'); // Asegúrate de que este ID coincide con el de tu elemento raíz

type Nota = {
  id: number;
  titulo: string;
  contenido: string;
};

const Notas: React.FC = () => {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [notaActual, setNotaActual] = useState<Nota | null>(null);
  const [titulo, setTitulo] = useState('');
  const [contenido, setContenido] = useState('');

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

  const cerrarModal = () => {
    setModalIsOpen(false);
  };

  const guardarNota = () => {
    if (notaActual) {
      // Editar nota existente
      setNotas(notas.map(n => (n.id === notaActual.id ? { ...n, titulo, contenido } : n)));
    } else {
      // Crear nueva nota
      const nuevaNota: Nota = {
        id: Date.now(),
        titulo,
        contenido,
      };
      setNotas([...notas, nuevaNota]);
    }
    cerrarModal();
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h2>Notas</h2>
      <button onClick={abrirModalCrear}>Crear Nota</button>
      <ul style={{ listStyle: 'none', padding: 0 }}>
         {notas.map(nota => (
           <li
             key={nota.id}
             style={{
               display: 'flex',
               alignItems: 'center',
               cursor: 'pointer',
               margin: '0.5rem 0',
             }}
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
            right: 'auto',
            bottom: 'auto',
            marginRight: '-50%',
            transform: 'translate(-50%, -50%)',
            width: '400px',
          },
        }}
      >
        <h2>{notaActual ? 'Editar Nota' : 'Nueva Nota'}</h2>
        <form
          onSubmit={e => {
            e.preventDefault();
            guardarNota();
          }}
        >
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
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" onClick={cerrarModal} style={{ marginRight: '0.5rem' }}>
              Cancelar
            </button>
            <button type="submit">Guardar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Notas;
