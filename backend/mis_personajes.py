from fastapi import APIRouter, Query, HTTPException
from db import get_connection

router = APIRouter()

@router.get("/mis-personajes")
def obtener_mis_personajes(email: str = Query(...)):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener id del usuario por email
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    id_usuario = user["id_usuario"]

    # Obtener personajes del usuario
    cursor.execute("""
        SELECT id_personaje, nombre, clase, nivel, ficha_json
        FROM Personaje
        WHERE usuario_id = %s
    """, (id_usuario,))
    personajes = cursor.fetchall()

    conn.close()
    return personajes
