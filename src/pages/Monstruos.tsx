import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContex';
import {
  Card,
  CardContent,
  Typography,
  Avatar,
  Container,
  Button
} from '@mui/material';
import FichaMonstruo from '../components/FichaMonstruo/FichaMonstruo';

type Monstruo = {
  id_monstruo: number;
  nombre: string;
  descripcion: string;
  imagen?: string;
  estadisticas: string;
};

const Monstruos: React.FC = () => {
  const { usuario } = useAuth();
  const [monstruos, setMonstruos] = useState<Monstruo[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [monstruoEditando, setMonstruoEditando] = useState<Monstruo | null>(null);

  const obtenerMonstruos = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/monstruos');
      const data = await res.json();
      setMonstruos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar monstruos', err);
    }
  };

  const guardarMonstruo = async (formData: FormData) => {
    try {
      const url = monstruoEditando
        ? `http://127.0.0.1:8000/editar-monstruo/${monstruoEditando.id_monstruo}`
        : 'http://127.0.0.1:8000/crear-monstruo';

      const res = await fetch(url, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        setMostrarFormulario(false);
        setMonstruoEditando(null);
        obtenerMonstruos();
      } else {
        alert('Error al guardar el monstruo');
      }
    } catch (err) {
      console.error('Error al guardar monstruo', err);
    }
  };

  const borrarMonstruo = async (id_monstruo: number) => {
    const confirm = window.confirm('¿Estás seguro de que quieres borrar este monstruo?');
    if (!confirm) return;

    try {
      const res = await fetch(`http://127.0.0.1:8000/borrar-monstruo/${id_monstruo}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        obtenerMonstruos();
      }
    } catch (err) {
      console.error('Error al borrar monstruo', err);
    }
  };

  useEffect(() => {
    if (usuario?.esAdmin) {
      obtenerMonstruos();
    }
  }, [usuario]);

  if (!usuario || !usuario.esAdmin) {
    return <p>Acceso restringido. Solo los administradores pueden ver esta página.</p>;
  }

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Gestión de Monstruos</Typography>

      <Button
        variant="contained"
        color="primary"
        sx={{ my: 2 }}
        onClick={() => {
          setMostrarFormulario(!mostrarFormulario);
          setMonstruoEditando(null);
        }}
      >
        {mostrarFormulario ? 'Cancelar' : 'Crear Nuevo Monstruo'}
      </Button>

      {mostrarFormulario && (
        <FichaMonstruo
          onGuardar={guardarMonstruo}
          onCancelar={() => {
            setMostrarFormulario(false);
            setMonstruoEditando(null);
          }}
          datosIniciales={monstruoEditando}
        />
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        {monstruos.map(m => {
          const stats = JSON.parse(m.estadisticas || '{}');
          return (
            <Card key={m.id_monstruo} style={{ width: 260 }}>
              <CardContent style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Avatar
                  src={m.imagen ? `data:image/png;base64,${m.imagen}` : undefined}
                  sx={{ width: 80, height: 80, marginBottom: '1rem' }}
                >
                  {!m.imagen && m.nombre[0].toUpperCase()}
                </Avatar>

                <Typography variant="h6">{m.nombre}</Typography>
                <Typography variant="body2" color="textSecondary">{m.descripcion}</Typography>
                <Typography variant="caption" sx={{ mt: 1 }}>
                  🧠 Int: {stats.inteligencia} | 💪 Fue: {stats.fuerza} <br />
                  ❤️ Vida: {stats.hp} | 🛡 Defensa: {stats.defensa}
                </Typography>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      setMostrarFormulario(true);
                      setMonstruoEditando(m);
                    }}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outlined"
                    color="error"
                    size="small"
                    onClick={() => borrarMonstruo(m.id_monstruo)}
                  >
                    Borrar
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </Container>
  );
};

export default Monstruos;
