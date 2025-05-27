from fastapi import APIRouter, Request, HTTPException, Depends, UploadFile, File, Form
from db import get_connection
import secrets
import os

router = APIRouter()

# Ruta a la imagen genérica
RUTA_IMAGEN_GENERICA = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "images", "partida-imagen-generica.png"))

def obtener_usuario_actual(request: Request):
    email = request.headers.get("X-User-Email")
    if not email:
        raise HTTPException(status_code=401, detail="No autenticado")

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Usuario WHERE email = %s", (email,))
    usuario = cursor.fetchone()
    conn.close()

    if not usuario:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")

    return usuario

@router.post("/crear-partida")
async def crear_partida(
    nombre: str = Form(...),
    descripcion: str = Form(...),
    dias_semana: str = Form(...),
    horario: str = Form(...),
    imagen: UploadFile = File(None),
    request: Request = None,
    usuario: dict = Depends(obtener_usuario_actual)
):
    conn = get_connection()
    cursor = conn.cursor()

    codigo_invitacion = secrets.token_urlsafe(6)
    id_master = usuario["id_usuario"]

    # Si se subió una imagen, la usamos
    if imagen:
        contenido = await imagen.read()
        mime_type = imagen.content_type
    else:
        # Si no, usamos la imagen genérica por defecto
        try:
            with open(RUTA_IMAGEN_GENERICA, "rb") as f:
                contenido = f.read()
            mime_type = "image/png"
        except Exception as e:
            print("⚠️ No se pudo leer la imagen por defecto:", e)
            contenido = None
            mime_type = None

    cursor.execute("""
        INSERT INTO Partida (nombre, descripcion, dias_semana, horario, codigo_invitacion, id_master, imagen, imagen_mime)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        nombre,
        descripcion,
        dias_semana,
        horario,
        codigo_invitacion,
        id_master,
        contenido,
        mime_type
    ))

    id_partida = cursor.lastrowid

    cursor.execute("""
        INSERT INTO PersonajeEnPartida (id_usuario, id_partida)
        VALUES (%s, %s)
    """, (id_master, id_partida))

    conn.commit()
    conn.close()

    return { "mensaje": "Partida creada correctamente", "codigo_invitacion": codigo_invitacion }
