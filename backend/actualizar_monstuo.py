from fastapi import APIRouter, Form, UploadFile, File, HTTPException
from db import get_connection
import base64

router = APIRouter()

@router.post("/editar-monstruo/{id_monstruo}")
async def editar_monstruo(
    id_monstruo: int,
    nombre: str = Form(...),
    descripcion: str = Form(...),
    estadisticas: str = Form(...),
    imagen: UploadFile = File(None)
):
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT id_monstruo FROM monstruo WHERE id_monstruo = %s", (id_monstruo,))
        monstruo = cursor.fetchone()
        if not monstruo:
            raise HTTPException(status_code=404, detail="Monstruo no encontrado")

        imagen_base64 = None
        if imagen:
            contenido = await imagen.read()
            imagen_base64 = base64.b64encode(contenido).decode('utf-8')

        if imagen_base64:
            cursor.execute("""
                UPDATE monstruo
                SET nombre = %s,
                    descripcion = %s,
                    estadisticas = %s,
                    imagen = %s
                WHERE id_monstruo = %s
            """, (nombre, descripcion, estadisticas, imagen_base64, id_monstruo))
        else:
            cursor.execute("""
                UPDATE monstruo
                SET nombre = %s,
                    descripcion = %s,
                    estadisticas = %s
                WHERE id_monstruo = %s
            """, (nombre, descripcion, estadisticas, id_monstruo))

        conn.commit()
        return {"mensaje": "Monstruo actualizado correctamente"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar monstruo: {str(e)}")

    finally:
        conn.close()
