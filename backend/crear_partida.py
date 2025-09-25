from fastapi import APIRouter, Request, HTTPException, Depends, UploadFile, File, Form
from db import get_connection
import secrets
import os

router = APIRouter()

# Ruta absoluta hacia la imagen por defecto para partidas sin imagen personalizada
RUTA_IMAGEN_GENERICA = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "images", "partida-imagen-generica.png")
)

# Función auxiliar que obtiene los datos del usuario autenticado desde el header
def obtener_usuario_actual(request: Request):
    email = request.headers.get("X-User-Email")  # Se espera el email en el header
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

# Endpoint para crear una nueva partida de rol
@router.post("/crear-partida")
async def crear_partida(
    nombre: str = Form(...),                         # Nombre de la partida
    descripcion: str = Form(...),                    # Descripción de la partida
    dias_semana: str = Form(...),                    # Días de la semana en que se juega
    horario: str = Form(...),                        # Horario de la partida
    imagen: UploadFile = File(None),                 # Imagen de portada (opcional)
    request: Request = None,                         # Petición entrante (para extraer headers)
    usuario: dict = Depends(obtener_usuario_actual)  # Usuario autenticado
):
    conn = get_connection()
    cursor = conn.cursor()

    # Generar un código único de invitación para unirse a la partida
    codigo_invitacion = secrets.token_urlsafe(6)
    id_master = usuario["id_usuario"]  # El usuario que crea la partida será el máster

    # Procesar imagen: usar la subida o la genérica
    if imagen:
        contenido = await imagen.read()
        mime_type = imagen.content_type
    else:
        try:
            # Cargar imagen por defecto si no se subió ninguna
            with open(RUTA_IMAGEN_GENERICA, "rb") as f:
                contenido = f.read()
            mime_type = "image/png"
        except Exception as e:
            print("No se pudo leer la imagen por defecto:", e)
            contenido = None
            mime_type = None

    # Insertar la nueva partida en la base de datos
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

    id_partida = cursor.lastrowid  # Obtener el ID de la partida recién creada

    # Registrar al máster como participante de la partida
    cursor.execute("""
        INSERT INTO PersonajeEnPartida (id_usuario, id_partida)
        VALUES (%s, %s)
    """, (id_master, id_partida))

    conn.commit()  # Confirmar cambios en la base de datos
    conn.close()

    # Devolver mensaje y el código de invitación generado
    return {
        "mensaje": "Partida creada correctamente",
        "codigo_invitacion": codigo_invitacion
    }
