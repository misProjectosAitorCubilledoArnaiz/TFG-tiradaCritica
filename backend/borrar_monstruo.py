from fastapi import APIRouter, HTTPException
from db import get_connection

router = APIRouter()

@router.delete("/borrar-monstruo/{id_monstruo}")
def borrar_monstruo(id_monstruo: int):
    # Establecer conexión con la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Eliminar relaciones del monstruo con partidas (evita errores por claves foráneas)
        cursor.execute("DELETE FROM monstruo_partida WHERE id_monstruo = %s", (id_monstruo,))

        # Eliminar el monstruo de la tabla principal
        cursor.execute("DELETE FROM monstruo WHERE id_monstruo = %s", (id_monstruo,))

        # Confirmar cambios en la base de datos
        conn.commit()

        # Respuesta de éxito
        return {"mensaje": "Monstruo eliminado correctamente"}

    except Exception as e:
        # En caso de error, deshacer cambios y devolver mensaje de error
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al borrar monstruo: {str(e)}")
    
    finally:
        # Cerrar conexión con la base de datos
        conn.close()
