import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContex';
import CrearPersonaje from '../components/FichaPersonaje/FichaPersonaje';
import FichaVisual from '../components/FichaPersonaje/FichaVisual';
import {
  Card,
  CardContent,
  Typography,
  Avatar,
  Container,
  Button
} from '@mui/material';
import { API_BASE_URL } from '../config';

type Personaje = {
  id_personaje: number;
  nombre: string;
  clase: string;
  nivel: number;
  ficha_json?: string;
};

const MisPersonajes: React.FC = () => {
  const { usuario } = useAuth();
  const [personajes, setPersonajes] = useState<Personaje[]>([]);
  const [personajeSeleccionado, setPersonajeSeleccionado] = useState<any | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const email = usuario?.email;

  const obtenerPersonajes = async () => {
    if (!email) return;
    try {
      const res = await fetch(`${API_BASE_URL}/mis-personajes?email=${email}`);
      const data = await res.json();
      setPersonajes(data);
    } catch (err) {
      console.error("Error al cargar personajes", err);
    }
  };

  const guardarPersonaje = async (formData: FormData) => {
    if (!email) return;
    formData.append("email", email);
    try {
      const res = await fetch(`${API_BASE_URL}/crear-personaje`, {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        obtenerPersonajes();
        setMostrarFormulario(false);
      }
    } catch (err) {
      console.error("Error al guardar personaje", err);
    }
  };

  const borrarPersonaje = async (id_personaje: number) => {
    const confirm = window.confirm("¿Estás seguro de que quieres borrar este personaje?");
    if (!confirm) return;

    try {
      const res = await fetch(`${API_BASE_URL}/borrar-personaje?id_personaje=${id_personaje}`, {
        method: "DELETE",
      });
      if (res.ok) {
        obtenerPersonajes();
      } else {
        alert("No se pudo borrar el personaje");
      }
    } catch (err) {
      console.error("Error al borrar personaje", err);
    }
  };

  useEffect(() => {
    obtenerPersonajes();
  }, [email]);

  if (!usuario) return <p>Debes iniciar sesión para ver tus personajes.</p>;

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4">Tus Personajes</Typography>

      <Button
        variant="contained"
        color="primary"
        sx={{ my: 2 }}
        onClick={() => setMostrarFormulario(!mostrarFormulario)}
      >
        {mostrarFormulario ? 'Cancelar' : 'Crear Nuevo Personaje'}
      </Button>

      {mostrarFormulario && <CrearPersonaje onGuardar={guardarPersonaje} />}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        {personajes.map(p => (
          <Card key={p.id_personaje} style={{ width: 250 }}>
            <CardContent style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Avatar
                src={`${API_BASE_URL}/personaje/${p.id_personaje}/imagen`}
                alt={p.nombre}
                sx={{ width: 80, height: 80, marginBottom: '1rem' }}
              />
              <Typography variant="h6">{p.nombre}</Typography>
              <Typography color="text.secondary">Clase: {p.clase}</Typography>
              <Typography color="text.secondary">Nivel: {p.nivel}</Typography>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    const datosCompletos = {
                      nombre: p.nombre,
                      clase: p.clase,
                      nivel: p.nivel,
                      imagen_url: `${API_BASE_URL}/personaje/${p.id_personaje}/imagen`,
                      ...(p.ficha_json ? JSON.parse(p.ficha_json) : {}),
                    };
                    setPersonajeSeleccionado(datosCompletos);
                  }}
                >
                  Ver Ficha
                </Button>

                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={() => borrarPersonaje(p.id_personaje)}
                >
                  Borrar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {personajeSeleccionado && (
        <div style={{ marginTop: '2rem' }}>
          <Typography variant="h5" gutterBottom>
            Ficha de {personajeSeleccionado.nombre}
          </Typography>
          <FichaVisual datos={personajeSeleccionado} />
          <Button
            onClick={() => setPersonajeSeleccionado(null)}
            variant="contained"
            color="secondary"
            sx={{ mt: 2 }}
          >
            Cerrar
          </Button>
        </div>
      )}
    </Container>
  );
};

export default MisPersonajes;
