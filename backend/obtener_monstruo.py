from fastapi import APIRouter,HTTPException, Response
from db import get_connection
import base64

router = APIRouter()

@router.get("/monstruos")
def obtener_monstruos():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT id_monstruo, nombre, descripcion, estadisticas FROM monstruo")
    monstruos = cursor.fetchall()

    for m in monstruos:
        m["imagen"] = f"http://localhost:8000/monstruo/{m['id_monstruo']}/imagen"

    conn.close()
    return monstruos


@router.get("/monstruo/{id_monstruo}/imagen")
def obtener_imagen_monstruo(id_monstruo: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT imagen, imagen_mime FROM monstruo WHERE id_monstruo = %s", (id_monstruo,))
    monstruo = cursor.fetchone()
    conn.close()

    if monstruo and monstruo["imagen"]:
        return Response(content=monstruo["imagen"], media_type=monstruo["imagen_mime"])
    else:
        raise HTTPException(status_code=404, detail="Imagen de monstruo no encontrada")