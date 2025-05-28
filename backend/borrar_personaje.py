from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()

@router.delete("/borrar-personaje")
def borrar_personaje(id_personaje: int = Query(...)):
    print(f"[DEBUG] Borrando personaje con ID: {id_personaje}")  # <--- Agregado

    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM Personaje WHERE id_personaje = %s", (id_personaje,))
    conn.commit()
    conn.close()
    return {"mensaje": "Personaje eliminado correctamente"}
