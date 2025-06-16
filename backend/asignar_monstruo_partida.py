from fastapi import APIRouter, Form, HTTPException
from db import get_connection

router = APIRouter()

@router.post("/asignar-monstruo-a-partida")
async def asignar_monstruo_a_partida(
    id_partida: int = Form(...),   # ID de la partida a la que se quiere asignar el monstruo
    id_monstruo: int = Form(...)   # ID del monstruo que se quiere asignar
):
    # Establecer conexión y crear cursor para la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Comprobar si el monstruo ya está asignado a esta partida
        cursor.execute(
            "SELECT * FROM monstruo_partida WHERE id_partida = %s AND id_monstruo = %s",
            (id_partida, id_monstruo)
        )
        if cursor.fetchone():
            # Si ya existe una relación, lanzar error 400
            raise HTTPException(status_code=400, detail="Monstruo ya asignado a la partida")

        # Insertar la nueva relación entre monstruo y partida
        cursor.execute(
            "INSERT INTO monstruo_partida (id_partida, id_monstruo) VALUES (%s, %s)",
            (id_partida, id_monstruo)
        )
        
        # Confirmar la operación
        conn.commit()

        # Devolver mensaje de éxito
        return {"mensaje": "Monstruo asignado correctamente a la partida"}

    except Exception as e:
        # En caso de error, revertir la operación y devolver error 500
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Error al asignar monstruo: {str(e)}")
    
    finally:
        # Cerrar la conexión a la base de datos
        conn.close()
