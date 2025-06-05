from fastapi import APIRouter, HTTPException, Form
from db import get_connection

router = APIRouter()

@router.get("/notas-de-partida")
async def obtener_notas(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute("SELECT * FROM nota WHERE id_partida = %s ORDER BY fecha_creacion DESC", (id_partida,))
        return cursor.fetchall()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@router.post("/crear-nota")
async def crear_nota(
    id_partida: int = Form(...),
    titulo: str = Form(...),
    contenido: str = Form(...)
    ):
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT INTO nota (id_partida, titulo, contenido) VALUES (%s, %s, %s)",
            (id_partida, titulo, contenido)
        )
        conn.commit()
        return { "mensaje": "Nota creada correctamente" }
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()
