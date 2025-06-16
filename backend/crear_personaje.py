from fastapi import APIRouter, Form, HTTPException, UploadFile, File
from db import get_connection
import json
import os

router = APIRouter()

@router.post("/crear-personaje")
async def crear_personaje(
    email: str = Form(...),
    nombre: str = Form(...),
    clase: str = Form(...),
    nivel: int = Form(...),
    ficha_json: str = Form(...),
    imagen: UploadFile = File(None)
):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener ID del usuario
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    usuario = cursor.fetchone()
    if not usuario:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    id_usuario = usuario["id_usuario"]

    # Validar JSON
    try:
        json.loads(ficha_json)
    except json.JSONDecodeError:
        conn.close()
        raise HTTPException(status_code=400, detail="ficha_json no es un JSON válido")

    # Log para depuración
    print("Imagen recibida:", imagen.filename if imagen and imagen.filename else "No")

    # Leer imagen personalizada o usar la imagen genérica
    if imagen and imagen.filename:
        try:
            imagen_binaria = await imagen.read()
            imagen_mime = imagen.content_type or "image/png"
        except Exception as e:
            conn.close()
            raise HTTPException(status_code=500, detail=f"Error leyendo imagen: {str(e)}")
    else:
        ruta_imagen = os.path.join(os.path.dirname(__file__), "personaje-generico.png")
        if not os.path.exists(ruta_imagen):
            conn.close()
            raise HTTPException(status_code=500, detail="Imagen por defecto no encontrada")
        with open(ruta_imagen, "rb") as f:
            imagen_binaria = f.read()
        imagen_mime = "image/png"

    # Insertar personaje
    cursor.execute("""
        INSERT INTO Personaje (
            nombre, clase, nivel, ficha_json, usuario_id, imagen, imagen_mime
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """, (
        nombre, clase, nivel, ficha_json, id_usuario, imagen_binaria, imagen_mime
    ))

    conn.commit()
    conn.close()

    return {"mensaje": "Personaje creado correctamente"}
