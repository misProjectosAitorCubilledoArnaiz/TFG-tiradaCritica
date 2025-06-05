from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()
@router.delete("/partida/{id_partida}")
def borrar_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("DELETE FROM comentariopartida WHERE id_partida = %s", (id_partida,))
        cursor.execute("DELETE FROM personajeenpartida WHERE id_partida = %s", (id_partida,))
        cursor.execute("DELETE FROM monstruo_partida WHERE id_partida = %s", (id_partida,))
        cursor.execute("DELETE FROM jugadoresenpartida WHERE id_partida = %s", (id_partida,))
        cursor.execute("DELETE FROM nota WHERE id_partida = %s", (id_partida,))
        cursor.execute("DELETE FROM partida WHERE id_partida = %s", (id_partida,))
        cursor.execute("DELETE FROM chat WHERE id_partida = %s", (id_partida,)) 
        
        conn.commit()
        return {"mensaje": "Partida y todos los datos relacionados eliminados correctamente"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al borrar partida: {str(e)}")

    finally:
        conn.close()
