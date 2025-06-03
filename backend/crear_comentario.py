from fastapi import APIRouter, Body, HTTPException
from db import get_connection

router = APIRouter()

@router.post("/comentarios")
def agregar_comentario(data: dict = Body(...)):
    texto = data.get("texto")
    id_usuario = data.get("id_usuario")
    id_partida = data.get("id_partida")

    if not texto or not id_usuario or not id_partida:
        raise HTTPException(status_code=400, detail="Faltan campos")

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO ComentarioPartida (id_partida, id_usuario, texto) VALUES (%s, %s, %s)",
        (id_partida, id_usuario, texto)
    )
    conn.commit()
    conn.close()
    return {"mensaje": "Comentario agregado"}

@router.get("/comentarios/{id_partida}")
def obtener_comentarios(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("""
        SELECT c.texto, c.fecha, u.nombre
        FROM ComentarioPartida c
        JOIN Usuario u ON c.id_usuario = u.id_usuario
        WHERE c.id_partida = %s
        ORDER BY c.fecha DESC
    """, (id_partida,))
    comentarios = cursor.fetchall()
    conn.close()
    return comentarios