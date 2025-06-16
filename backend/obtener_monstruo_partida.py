from fastapi import APIRouter
from db import get_connection

router = APIRouter()

@router.get("/monstruos-de-partida")
def obtener_monstruos_de_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT m.id_monstruo, m.nombre, m.descripcion, m.estadisticas, m.imagen_mime
        FROM monstruo m
        JOIN monstruo_partida mp ON m.id_monstruo = mp.id_monstruo
        WHERE mp.id_partida = %s
    """, (id_partida,))
    
    monstruos = cursor.fetchall()
    conn.close()

    # Agrega URL a la imagen en lugar de devolver el binario
    for m in monstruos:
        m["imagen"] = f"http://localhost:8000/monstruo/{m['id_monstruo']}/imagen" if m.get("imagen_mime") else None
        m.pop("imagen_mime", None)  # opcional: elimina el campo mime si no lo necesitas

    return monstruos
