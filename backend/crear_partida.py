from fastapi import APIRouter, Request, HTTPException, Depends
from pydantic import BaseModel
from db import get_connection
import secrets

router = APIRouter()

class CrearPartidaRequest(BaseModel):
    nombre: str
    descripcion: str
    dias_semana: str
    horario: str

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
def crear_partida(
    data: CrearPartidaRequest,
    request: Request,
    usuario: dict = Depends(obtener_usuario_actual)
):
    conn = get_connection()
    cursor = conn.cursor()

    codigo_invitacion = secrets.token_urlsafe(6)
    id_master = usuario["id_usuario"]

    cursor.execute("""
        INSERT INTO Partida (nombre, descripcion, dias_semana, horario, codigo_invitacion, id_master)
        VALUES (%s, %s, %s, %s, %s, %s)
    """, (
        data.nombre,
        data.descripcion,
        data.dias_semana,
        data.horario,
        codigo_invitacion,
        id_master
    ))

    # ✅ Obtener el ID de la partida recién insertada
    id_partida = cursor.lastrowid

    # ✅ Insertar al máster como jugador
    cursor.execute("""
        INSERT INTO PersonajeEnPartida (id_usuario, id_partida)
        VALUES (%s, %s)
    """, (id_master, id_partida))

    conn.commit()
    conn.close()

    return { "mensaje": "Partida creada correctamente", "codigo_invitacion": codigo_invitacion }
