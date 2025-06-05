from fastapi import APIRouter, Form, HTTPException, Query
from db import get_connection

router = APIRouter()

# Obtener todos los mensajes de una partida
@router.get("/mensajes-de-partida")
def obtener_mensajes(id_partida: int = Query(...)):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT chat.id, usuario.nombre AS autor, chat.contenido, chat.fecha_envio
        FROM chat
        JOIN usuario ON chat.id_usuario = usuario.id_usuario
        WHERE chat.id_partida = %s
        ORDER BY chat.fecha_envio ASC
    """, (id_partida,))

    mensajes = cursor.fetchall()
    conn.close()

    resultado = [{
        "id": m[0],
        "autor": m[1],
        "contenido": m[2],
        "fecha": m[3].isoformat() if hasattr(m[3], 'isoformat') else str(m[3])
    } for m in mensajes]

    return resultado

# Añadir una nueva tirada o mensaje
@router.post("/nueva-tirada")
def nueva_tirada(
    id_partida: int = Form(...),
    id_usuario: str = Form(...),
    contenido: str = Form(...)
):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            INSERT INTO Chat (id_partida, id_usuario, contenido)
            VALUES (%s, %s, %s)
        """, (id_partida, id_usuario, contenido))
        conn.commit()
        return {"mensaje": "Mensaje guardado"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()