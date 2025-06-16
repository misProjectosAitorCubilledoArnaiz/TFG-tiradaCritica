from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()

@router.delete("/borrar-personaje")
def borrar_personaje(id_personaje: int = Query(...)):
    # Imprime en consola el ID del personaje que se va a borrar (útil para depuración)
    print(f"[DEBUG] Borrando personaje con ID: {id_personaje}")  # <--- Agregado

    # Establece conexión con la base de datos
    conn = get_connection()
    cursor = conn.cursor()

    # Ejecuta la sentencia SQL para eliminar el personaje con el ID proporcionado
    cursor.execute("DELETE FROM Personaje WHERE id_personaje = %s", (id_personaje,))

    # Confirma los cambios en la base de datos
    conn.commit()

    # Cierra la conexión a la base de datos
    conn.close()

    # Devuelve un mensaje de éxito
    return {"mensaje": "Personaje eliminado correctamente"}
