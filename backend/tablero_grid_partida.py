from fastapi import APIRouter, HTTPException
from db import get_connection

router = APIRouter()

@router.get("/partida/{id_partida}")
def obtener_info_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT id_partida, nombre, descripcion, dias_semana, horario, codigo_invitacion, id_master
        FROM Partida
        WHERE id_partida = %s
    """, (id_partida,))
    partida = cursor.fetchone()
    conn.close()

    if not partida:
        raise HTTPException(status_code=404, detail="Partida no encontrada")

    return partida
