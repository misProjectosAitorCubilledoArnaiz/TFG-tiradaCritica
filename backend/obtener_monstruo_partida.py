from fastapi import APIRouter
from db import get_connection

router = APIRouter()

@router.get("/monstruos-de-partida")
def obtener_monstruos_de_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT m.id_monstruo, m.nombre, m.descripcion, m.imagen, m.estadisticas
        FROM monstruo m
        JOIN monstruo_partida mp ON m.id_monstruo = mp.id_monstruo
        WHERE mp.id_partida = %s
    """, (id_partida,))
    
    monstruos = cursor.fetchall()
    conn.close()
    return monstruos
