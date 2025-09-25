from fastapi import APIRouter
from db import get_connection
from config import API_BASE_URL

router = APIRouter()

# Endpoint para obtener todos los monstruos asignados a una partida específica
@router.get("/monstruos-de-partida")
def obtener_monstruos_de_partida(id_partida: int):
    # Establecer conexión con la base de datos
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Consulta SQL para obtener los monstruos asignados a la partida
    cursor.execute("""
        SELECT m.id_monstruo, m.nombre, m.descripcion, m.estadisticas, m.imagen_mime
        FROM monstruo m
        JOIN monstruo_partida mp ON m.id_monstruo = mp.id_monstruo
        WHERE mp.id_partida = %s
    """, (id_partida,))
    
    monstruos = cursor.fetchall()
    conn.close()  # Cerrar la conexión a la base de datos

    # Para cada monstruo, generar una URL para acceder a su imagen (si tiene)
    for m in monstruos:
        # Si existe imagen asociada, construir la URL del endpoint de imagen
        m["imagen"] = f"{API_BASE_URL}/monstruo/{m['id_monstruo']}/imagen" if m.get("imagen_mime") else None
        m.pop("imagen_mime", None)  # Eliminar el campo `imagen_mime` si ya no se necesita en la respuesta

    return monstruos  # Devolver lista de monstruos con sus datos y URL de imagen (si aplica)
