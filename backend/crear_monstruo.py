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

        contenido = await imagen.read() if imagen else None
        mime_type = imagen.content_type if imagen else None

        cursor.execute("""
            INSERT INTO monstruo (nombre, descripcion, estadisticas, imagen, imagen_mime)
            VALUES (%s, %s, %s, %s, %s)
        """, (nombre, descripcion, estadisticas, contenido, mime_type))

        conn.commit()
        return {"mensaje": "Monstruo creado correctamente"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al crear monstruo: {str(e)}")

    finally:
        conn.close()
