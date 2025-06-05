from fastapi import APIRouter, Form, HTTPException
from db import get_connection

router = APIRouter()

@router.post("/asignar-monstruo-a-partida")
async def asignar_monstruo_a_partida(
    id_partida: int = Form(...),
    id_monstruo: int = Form(...)
):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "SELECT * FROM monstruo_partida WHERE id_partida = %s AND id_monstruo = %s",
            (id_partida, id_monstruo)
        )
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Monstruo ya asignado a la partida")

        cursor.execute(
            "INSERT INTO monstruo_partida (id_partida, id_monstruo) VALUES (%s, %s)",
            (id_partida, id_monstruo)
        )
        conn.commit()
        return {"mensaje": "Monstruo asignado correctamente a la partida"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al asignar monstruo: {str(e)}")
    
    finally:
        conn.close()
