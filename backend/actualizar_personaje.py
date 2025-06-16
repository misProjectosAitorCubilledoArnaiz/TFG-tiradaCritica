from fastapi import APIRouter, Form, HTTPException
from db import get_connection
import json

router = APIRouter()

@router.post("/actualizar-personaje")
async def actualizar_personaje(
    id_personaje: int = Form(...),             # ID del personaje a actualizar
    nombre: str = Form(...),                   # Nuevo nombre del personaje
    clase: str = Form(...),                    # Nueva clase del personaje
    nivel: int = Form(...),                    # Nuevo nivel
    ficha_json: str = Form(...)                # JSON con el resto de datos (atributos, combate, etc.)
):
    # Obtener conexión y cursor a la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    # Comprobar si el personaje existe en la base de datos
    cursor.execute("SELECT id_personaje FROM Personaje WHERE id_personaje = %s", (id_personaje,))
    personaje = cursor.fetchone()
    if not personaje:
        # Si no existe, cerrar conexión y lanzar excepción
        conn.close()
        raise HTTPException(status_code=404, detail="Personaje no encontrado")

    # Ejecutar la actualización de los campos del personaje
    cursor.execute("""
        UPDATE Personaje
        SET nombre = %s,
            clase = %s,
            nivel = %s,
            ficha_json = %s
        WHERE id_personaje = %s
    """, (nombre, clase, nivel, ficha_json, id_personaje))

    # Confirmar los cambios y cerrar conexión
    conn.commit()
    conn.close()

    # Devolver respuesta de éxito
    return {"mensaje": "Personaje actualizado correctamente"}
