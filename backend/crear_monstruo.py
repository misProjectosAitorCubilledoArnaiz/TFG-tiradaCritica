from fastapi import APIRouter, UploadFile, Form, File, HTTPException
from db import get_connection
import base64

router = APIRouter()

# Endpoint para crear un nuevo monstruo en la base de datos
@router.post("/crear-monstruo")
async def crear_monstruo(
    nombre: str = Form(...),             # Nombre del monstruo
    descripcion: str = Form(...),        # Descripción del monstruo
    estadisticas: str = Form(...),       # Estadísticas del monstruo en formato JSON (como string)
    imagen: UploadFile = File(None)      # Imagen del monstruo (opcional)
):
    try:
        conn = get_connection()          # Conexión a la base de datos
        cursor = conn.cursor()

        # Si se subió una imagen, se lee su contenido y tipo MIME
        contenido = await imagen.read() if imagen else None
        mime_type = imagen.content_type if imagen else None

        # Inserta el nuevo monstruo en la base de datos, incluyendo su imagen en binario y tipo MIME
        cursor.execute("""
            INSERT INTO monstruo (nombre, descripcion, estadisticas, imagen, imagen_mime)
            VALUES (%s, %s, %s, %s, %s)
        """, (nombre, descripcion, estadisticas, contenido, mime_type))

        conn.commit()  # Guarda los cambios
        return {"mensaje": "Monstruo creado correctamente"}

    except Exception as e:
        conn.rollback()  # Revierte los cambios si ocurre un error
        raise HTTPException(status_code=500, detail=f"Error al crear monstruo: {str(e)}")

    finally:
        conn.close()  # Cierra la conexión a la base de datos
