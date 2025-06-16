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
        # Obtener conexión y cursor a la base de datos
        conn = get_connection()
        cursor = conn.cursor()

        # Verificar si el monstruo existe
        cursor.execute("SELECT id_monstruo FROM monstruo WHERE id_monstruo = %s", (id_monstruo,))
        monstruo = cursor.fetchone()
        if not monstruo:
            raise HTTPException(status_code=404, detail="Monstruo no encontrado")

        # Leer la imagen si se ha proporcionado, y codificarla en base64
        imagen_base64 = None
        if imagen:
            contenido = await imagen.read()
            imagen_base64 = base64.b64encode(contenido).decode('utf-8')

        # Si se proporciona nueva imagen, actualizar también el campo de imagen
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
            # Si no hay nueva imagen, solo actualizar el resto de campos
            cursor.execute("""
                UPDATE monstruo
                SET nombre = %s,
                    descripcion = %s,
                    estadisticas = %s
                WHERE id_monstruo = %s
            """, (nombre, descripcion, estadisticas, id_monstruo))

        # Confirmar los cambios en la base de datos
        conn.commit()
        return {"mensaje": "Monstruo actualizado correctamente"}

    except Exception as e:
        # Revertir los cambios en caso de error
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al actualizar monstruo: {str(e)}")

    finally:
        # Cerrar la conexión a la base de datos pase lo que pase
        conn.close()
