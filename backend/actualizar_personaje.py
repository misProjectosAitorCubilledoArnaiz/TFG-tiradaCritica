from fastapi import APIRouter, Form, HTTPException
from db import get_connection
import json

router = APIRouter()

@router.post("/actualizar-personaje")
async def actualizar_personaje(
    id_personaje: int = Form(...),
    nombre: str = Form(...),
    clase: str = Form(...),
    nivel: int = Form(...),
    ficha_json: str = Form(...)
):
    conn = get_connection()
    cursor = conn.cursor()

    # Comprobar si existe el personaje
    cursor.execute("SELECT id_personaje FROM Personaje WHERE id_personaje = %s", (id_personaje,))
    personaje = cursor.fetchone()
    if not personaje:
        conn.close()
        raise HTTPException(status_code=404, detail="Personaje no encontrado")

    # Actualizar los datos del personaje
    cursor.execute("""
        UPDATE Personaje
        SET nombre = %s,
            clase = %s,
            nivel = %s,
            ficha_json = %s
        WHERE id_personaje = %s
    """, (nombre, clase, nivel, ficha_json, id_personaje))

    conn.commit()
    conn.close()

    return {"mensaje": "Personaje actualizado correctamente"}
