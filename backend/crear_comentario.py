from fastapi import APIRouter, Body, HTTPException
from db import get_connection

router = APIRouter()

# Endpoint para agregar un nuevo comentario a una partida
@router.post("/comentarios")
def agregar_comentario(data: dict = Body(...)):
    # Extrae los datos necesarios del cuerpo de la petición
    texto = data.get("texto")
    id_usuario = data.get("id_usuario")
    id_partida = data.get("id_partida")

    # Validación: asegúrate de que no falte ninguno de los campos requeridos
    if not texto or not id_usuario or not id_partida:
        raise HTTPException(status_code=400, detail="Faltan campos")

    # Conexión a la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    # Inserta el comentario en la tabla ComentarioPartida
    cursor.execute(
        "INSERT INTO ComentarioPartida (id_partida, id_usuario, texto) VALUES (%s, %s, %s)",
        (id_partida, id_usuario, texto)
    )

    # Guarda los cambios
    conn.commit()
    conn.close()

    # Respuesta de éxito
    return {"mensaje": "Comentario agregado"}

# Endpoint para obtener todos los comentarios de una partida específica
@router.get("/comentarios/{id_partida}")
def obtener_comentarios(id_partida: int):
    # Conexión a la base de datos
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Consulta que obtiene los comentarios junto con el nombre del autor
    cursor.execute("""
        SELECT c.texto, c.fecha, u.nombre
        FROM ComentarioPartida c
        JOIN Usuario u ON c.id_usuario = u.id_usuario
        WHERE c.id_partida = %s
        ORDER BY c.fecha DESC
    """, (id_partida,))

    # Recupera todos los resultados como diccionarios
    comentarios = cursor.fetchall()
    conn.close()

    # Devuelve los comentarios en formato JSON
    return comentarios
