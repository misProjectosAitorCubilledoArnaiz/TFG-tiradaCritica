from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()

@router.delete("/partida/{id_partida}")
def borrar_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor()

    # Borrar en el orden adecuado para evitar conflictos por claves foráneas
    cursor.execute("DELETE FROM ComentarioPartida WHERE id_partida = %s", (id_partida,))
    cursor.execute("DELETE FROM PersonajeEnPartida WHERE id_partida = %s", (id_partida,))
    cursor.execute("DELETE FROM MonstruoEnPartida WHERE id_partida = %s", (id_partida,))
    cursor.execute("DELETE FROM JugadoresEnPartida WHERE id_partida = %s", (id_partida,))
    cursor.execute("DELETE FROM Partida WHERE id_partida = %s", (id_partida,))

    conn.commit()
    conn.close()
    return {"mensaje": "Partida y datos relacionados eliminados correctamente"}
