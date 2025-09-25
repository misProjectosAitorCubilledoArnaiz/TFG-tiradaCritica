from fastapi import APIRouter, HTTPException, Response
from db import get_connection
from config import API_BASE_URL
router = APIRouter()

# Endpoint para obtener la lista de todos los monstruos
@router.get("/monstruos")
def obtener_monstruos():
    # Conectar a la base de datos
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Consulta básica de los datos principales de todos los monstruos
    cursor.execute("SELECT id_monstruo, nombre, descripcion, estadisticas FROM monstruo")
    monstruos = cursor.fetchall()

    # Agregar una URL de imagen a cada monstruo, apuntando al endpoint que la sirve
    for m in monstruos:
        m["imagen"] = f"{API_BASE_URL}/monstruo/{m['id_monstruo']}/imagen"

    conn.close()  # Cerrar conexión a la base de datos
    return monstruos  # Retornar la lista de monstruos con su información y URL de imagen


# Endpoint para obtener la imagen de un monstruo específico por su ID
@router.get("/monstruo/{id_monstruo}/imagen")
def obtener_imagen_monstruo(id_monstruo: int):
    # Conectar a la base de datos
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener el contenido binario y el tipo MIME de la imagen del monstruo
    cursor.execute("SELECT imagen, imagen_mime FROM monstruo WHERE id_monstruo = %s", (id_monstruo,))
    monstruo = cursor.fetchone()
    conn.close()

    # Si se encontró imagen, devolverla como respuesta HTTP con su tipo MIME correcto
    if monstruo and monstruo["imagen"]:
        return Response(content=monstruo["imagen"], media_type=monstruo["imagen_mime"])
    else:
        # Si no se encuentra imagen o el ID es inválido, devolver error 404
        raise HTTPException(status_code=404, detail="Imagen de monstruo no encontrada")
