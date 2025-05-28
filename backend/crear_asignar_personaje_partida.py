from fastapi import APIRouter, UploadFile, Form, HTTPException
from db import get_connection
import json

router = APIRouter()

@router.post("/crear-y-asignar-personaje")
async def crear_y_asignar_personaje(
    email: str = Form(...),
    id_partida: int = Form(...),
    nombre: str = Form(...),
    clase: str = Form(...),
    nivel: int = Form(...),
    ficha_json: str = Form(...)
):
    conn = get_connection()
    cursor = conn.cursor()

    # Obtener el ID del usuario
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    usuario = cursor.fetchone()
    if not usuario:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    id_usuario = usuario[0]

    # Verificar si el personaje ya existe para este usuario
    cursor.execute("""
        SELECT id_personaje FROM Personaje 
        WHERE nombre = %s AND clase = %s AND nivel = %s AND usuario_id = %s
    """, (nombre, clase, nivel, id_usuario))
    personaje = cursor.fetchone()

    if personaje:
        id_personaje = personaje[0]
        # Ya existe, ahora verificar si ya está asignado a la partida
        cursor.execute("""
            SELECT id FROM personajeenpartida  
            WHERE id_personaje = %s AND id_partida = %s
        """, (id_personaje, id_partida))
        asignado = cursor.fetchone()

        if asignado:
            conn.close()
            return {"mensaje": "El personaje ya está asignado a esta partida"}

        # Asignar el personaje existente
        cursor.execute("""
            INSERT INTO personajeenpartida  (id_personaje, id_partida, id_usuario)
            VALUES (%s, %s, %s)
        """, (id_personaje, id_partida, id_usuario))
        conn.commit()
        conn.close()
        return {"mensaje": "Personaje existente asignado correctamente"}

    else:
        # Crear personaje nuevo
        cursor.execute("""
            INSERT INTO Personaje (nombre, clase, nivel, usuario_id, ficha_json)
            VALUES (%s, %s, %s, %s, %s)
        """, (nombre, clase, nivel, id_usuario, ficha_json))
        conn.commit()
        id_personaje = cursor.lastrowid

        # Asignar nuevo personaje a la partida
        cursor.execute("""
            INSERT INTO personajeenpartida (id_personaje, id_partida, id_usuario)
            VALUES (%s, %s, %s)
        """, (id_personaje, id_partida, id_usuario))
        conn.commit()
        conn.close()
        return {"mensaje": "Nuevo personaje creado y asignado correctamente"}
