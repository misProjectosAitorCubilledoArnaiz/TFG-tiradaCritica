from fastapi import APIRouter, Form, HTTPException
from db import get_connection
import json

router = APIRouter()

@router.post("/crear-personaje")
async def crear_personaje(
    email: str = Form(...),
    nombre: str = Form(...),
    clase: str = Form(...),
    nivel: int = Form(...),
    ficha_json: str = Form(...),
):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)  # ✅ aquí el cambio importante

    # Obtener ID del usuario
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    usuario = cursor.fetchone()
    if not usuario:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    id_usuario = usuario["id_usuario"]  # ya funciona porque es un diccionario

    try:
        json.loads(ficha_json)  # validación opcional
    except json.JSONDecodeError:
        conn.close()
        raise HTTPException(status_code=400, detail="ficha_json no es un JSON válido")

    # Insertar personaje
    cursor.execute("""
        INSERT INTO Personaje (
            nombre, clase, nivel, ficha_json, usuario_id
        )
        VALUES (%s, %s, %s, %s, %s)
    """, (
        nombre, clase, nivel, ficha_json, id_usuario
    ))

    conn.commit()
    conn.close()
    return { "mensaje": "Personaje creado correctamente" }
