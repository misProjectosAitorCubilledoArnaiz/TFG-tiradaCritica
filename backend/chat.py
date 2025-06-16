from fastapi import APIRouter, Form, HTTPException, Query
from db import get_connection

router = APIRouter()

# Obtener todos los mensajes del chat de una partida específica
@router.get("/mensajes-de-partida")
def obtener_mensajes(id_partida: int = Query(...)):
    # Establece conexión con la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    # Ejecuta una consulta para obtener todos los mensajes relacionados a la partida,
    # junto con el nombre del autor (usuario), ordenados por fecha ascendente
    cursor.execute("""
        SELECT chat.id, usuario.nombre AS autor, chat.contenido, chat.fecha_envio
        FROM chat
        JOIN usuario ON chat.id_usuario = usuario.id_usuario
        WHERE chat.id_partida = %s
        ORDER BY chat.fecha_envio ASC
    """, (id_partida,))

    mensajes = cursor.fetchall()
    conn.close()

    # Formatea los resultados en una lista de diccionarios legibles por el frontend
    resultado = [{
        "id": m[0],
        "autor": m[1],
        "contenido": m[2],
        "fecha": m[3].isoformat() if hasattr(m[3], 'isoformat') else str(m[3])
    } for m in mensajes]

    return resultado

# Registrar una nueva tirada o mensaje en el chat de una partida
@router.post("/nueva-tirada")
def nueva_tirada(
    id_partida: int = Form(...),
    id_usuario: str = Form(...),
    contenido: str = Form(...)
):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Inserta un nuevo mensaje en la tabla de chat con el ID de la partida, usuario y contenido
        cursor.execute("""
            INSERT INTO Chat (id_partida, id_usuario, contenido)
            VALUES (%s, %s, %s)
        """, (id_partida, id_usuario, contenido))

        conn.commit()
        return {"mensaje": "Mensaje guardado"}

    except Exception as e:
        # Si hay error, revierte los cambios y lanza excepción HTTP
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))

    finally:
        # Cierra la conexión a la base de datos
        conn.close()
