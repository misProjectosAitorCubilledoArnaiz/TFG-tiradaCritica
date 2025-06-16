from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()

@router.delete("/partida/{id_partida}")
def borrar_partida(id_partida: int):
    # Establece la conexión a la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Elimina todos los comentarios asociados a la partida
        cursor.execute("DELETE FROM comentariopartida WHERE id_partida = %s", (id_partida,))

        # Elimina todas las asociaciones de personajes con la partida
        cursor.execute("DELETE FROM personajeenpartida WHERE id_partida = %s", (id_partida,))

        # Elimina todas las asociaciones de monstruos con la partida
        cursor.execute("DELETE FROM monstruo_partida WHERE id_partida = %s", (id_partida,))

        # Elimina todos los registros de jugadores que se unieron a la partida
        cursor.execute("DELETE FROM jugadoresenpartida WHERE id_partida = %s", (id_partida,))

        # Elimina todas las notas vinculadas a esta partida
        cursor.execute("DELETE FROM nota WHERE id_partida = %s", (id_partida,))

        # Elimina la propia partida de la tabla principal
        cursor.execute("DELETE FROM partida WHERE id_partida = %s", (id_partida,))

        # Elimina los mensajes de chat asociados a la partida
        cursor.execute("DELETE FROM chat WHERE id_partida = %s", (id_partida,)) 
        
        # Guarda todos los cambios en la base de datos
        conn.commit()

        # Devuelve un mensaje de éxito
        return {"mensaje": "Partida y todos los datos relacionados eliminados correctamente"}

    except Exception as e:
        # Si ocurre algún error, revierte los cambios y lanza una excepción
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al borrar partida: {str(e)}")

    finally:
        # Cierra la conexión a la base de datos
        conn.close()
