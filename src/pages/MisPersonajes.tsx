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

type Personaje = {
  id_personaje: number;
  nombre: string;
  clase: string;
  nivel: number;
  imagen_url?: string;
  ficha_json?: string;
};

const MisPersonajes: React.FC = () => {
  const { usuario } = useAuth();
  const [personajes, setPersonajes] = useState<Personaje[]>([]);
  const [personajeSeleccionado, setPersonajeSeleccionado] = useState<any | null>(null);
  const email = usuario?.email;

  const obtenerPersonajes = async () => {
    if (!email) return;
    try {
      const res = await fetch(`http://127.0.0.1:8000/mis-personajes?email=${email}`);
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
      const res = await fetch("http://127.0.0.1:8000/crear-personaje", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        obtenerPersonajes();
      }
    } catch (err) {
      console.error("Error al guardar personaje", err);
    }
  };

  useEffect(() => {
    obtenerPersonajes();
  }, [email]);

  if (!usuario) return <p>Debes iniciar sesión para ver tus personajes.</p>;

  return (
    <Container sx={{ mt: 4 }}>
      <CrearPersonaje onGuardar={guardarPersonaje} />

      <Typography variant="h4" sx={{ mt: 4 }}>Tus Personajes</Typography>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        {personajes.map(p => (
          <Card key={p.id_personaje} style={{ width: 250 }}>
            <CardContent style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Avatar src={p.imagen_url || ''} alt={p.nombre} sx={{ width: 80, height: 80, marginBottom: '1rem' }} />
              <Typography variant="h6">{p.nombre}</Typography>
              <Typography color="text.secondary">Clase: {p.clase}</Typography>
              <Typography color="text.secondary">Nivel: {p.nivel}</Typography>

              <Button
                variant="outlined"
                size="small"
                sx={{ mt: 1 }}
                onClick={() => {
                  const datosCompletos = {
                    nombre: p.nombre,
                    clase: p.clase,
                    nivel: p.nivel,
                    ...(p.ficha_json ? JSON.parse(p.ficha_json) : {}),
                  };
                  setPersonajeSeleccionado(datosCompletos);
                }}
              >
                Ver Ficha
              </Button>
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
