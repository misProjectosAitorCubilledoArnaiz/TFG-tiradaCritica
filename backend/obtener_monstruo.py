from fastapi import APIRouter
from db import get_connection
import base64

router = APIRouter()

@router.get("/monstruos")
def obtener_monstruos():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT id_monstruo, nombre, descripcion, estadisticas, imagen FROM monstruo")
    monstruos = cursor.fetchall()

    conn.close()
    return monstruos
