from fastapi import APIRouter, UploadFile, Form, File, HTTPException
from db import get_connection
import base64

router = APIRouter()

@router.post("/crear-monstruo")
async def crear_monstruo(
    nombre: str = Form(...),
    descripcion: str = Form(...),
    estadisticas: str = Form(...),
    imagen: UploadFile = File(None)
):
    try:
        conn = get_connection()
        cursor = conn.cursor()

        imagen_base64 = None
        if imagen:
            contenido = await imagen.read()
            imagen_base64 = base64.b64encode(contenido).decode('utf-8')

        cursor.execute("""
            INSERT INTO monstruo (nombre, descripcion, estadisticas, imagen)
            VALUES (%s, %s, %s, %s)
        """, (nombre, descripcion, estadisticas, imagen_base64))

        conn.commit()
        return {"mensaje": "Monstruo creado correctamente"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear monstruo: {str(e)}")

    finally:
        conn.close()
