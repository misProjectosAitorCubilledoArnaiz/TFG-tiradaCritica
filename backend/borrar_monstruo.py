from fastapi import APIRouter, HTTPException
from db import get_connection

router = APIRouter()

@router.delete("/borrar-monstruo/{id_monstruo}")
def borrar_monstruo(id_monstruo: int):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("DELETE FROM monstruoenpartida WHERE id_monstruo = %s", (id_monstruo,))

        cursor.execute("DELETE FROM monstruo WHERE id_monstruo = %s", (id_monstruo,))
        conn.commit()

        return {"mensaje": "Monstruo eliminado correctamente"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al borrar monstruo: {str(e)}")
    finally:
        conn.close()
