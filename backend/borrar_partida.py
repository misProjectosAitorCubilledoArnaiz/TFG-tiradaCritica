from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()

@router.delete("/partida/{id_partida}")
def borrar_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM Partida WHERE id_partida = %s", (id_partida,))
    conn.commit()
    conn.close()
    return {"mensaje": "Partida borrada correctamente"}