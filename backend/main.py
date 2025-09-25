import os
import time
import secrets
import bcrypt

from typing import Optional
from contextlib import asynccontextmanager
from datetime import time

from fastapi import FastAPI, Request, HTTPException, UploadFile, File, Form, Body, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

from db import get_connection
from recuperar_contrasena import RecuperacionRequest, manejar_recuperacion
from limpieza import limpiar_tokens_expirados, limpiar_tokens_expirados_periodicamente
from config import API_BASE_URL, FRONTEND_ORIGIN

import socketio
from socketio import ASGIApp

# Routers
from crear_partida import router as crear_partida_router
from crear_personaje import router as crear_personaje_router
from mis_personajes import router as mis_personajes_router
from borrar_personaje import router as borrar_personaje_router
from personajes_en_partida import router as personajes_partida_router
from crear_asignar_personaje_partida import router as crear_asignar_personaje_partida_router
from actualizar_personaje import router as actualizar_personaje_router
from jugadores_en_partida import router as jugadores_en_partida_router
from borrar_partida import router as borrar_partida_router
from crear_comentario import router as crear_comentario_router
from obtener_monstruo import router as obtener_monstruo_router
from borrar_monstruo import router as borrar_monstruo_router
from crear_monstruo import router as crear_monstruo_router
from actualizar_monstuo import router as actualizar_monstuo_router
from asignar_monstruo_partida import router as asignar_monstruo_partida_router
from obtener_monstruo_partida import router as obtener_monstruo_partida_router
from notas import router as notas_router
from chat import router as chat_router
from tablero_grid_partida import router as tablero_grid_partida_router

# Lifespan
@asynccontextmanager
async def lifespan(app: FastAPI):
    limpiar_tokens_expirados()
    limpiar_tokens_expirados_periodicamente()
    yield

# FastAPI base
app = FastAPI(lifespan=lifespan)

# Middleware CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rutas
app.include_router(crear_partida_router)
app.include_router(crear_personaje_router)
app.include_router(mis_personajes_router)
app.include_router(borrar_personaje_router)
app.include_router(personajes_partida_router)
app.include_router(crear_asignar_personaje_partida_router)
app.include_router(actualizar_personaje_router)
app.include_router(jugadores_en_partida_router)
app.include_router(borrar_partida_router)
app.include_router(crear_comentario_router)
app.include_router(obtener_monstruo_router)
app.include_router(borrar_monstruo_router)
app.include_router(crear_monstruo_router)
app.include_router(actualizar_monstuo_router)
app.include_router(asignar_monstruo_partida_router)
app.include_router(obtener_monstruo_partida_router)
app.include_router(notas_router)
app.include_router(chat_router)
app.include_router(tablero_grid_partida_router)

sio = socketio.AsyncServer(cors_allowed_origins='*', async_mode='asgi')
sio_app = ASGIApp(sio, other_asgi_app=app)

tokens_por_partida = {}

@sio.event
async def connect(sid, environ):
    print(f"Cliente conectado: {sid}")

@sio.event
async def disconnect(sid):
    print(f"Cliente desconectado: {sid}")
    
@sio.on("limpiar_tablero")
async def limpiar_tablero(sid, data):
    id_partida = data.get("id_partida")
    if not id_partida:
        return
    tokens_por_partida[id_partida] = []  
    await sio.emit("estado-tablero", [], room=id_partida)

@sio.on("join_partida")
async def join_partida(sid, id_partida):
    await sio.enter_room(sid, id_partida)
    tokens = tokens_por_partida.get(id_partida, [])
    await sio.emit("estado-tablero", tokens, room=id_partida)

@sio.on("nuevo-token")
async def nuevo_token(sid, data):
    id_partida = data.get("id_partida")
    if not id_partida:
        return
    tokens_por_partida.setdefault(id_partida, []).append(data)
    await sio.emit("nuevo_token", data, room=id_partida)

@sio.on("mover_token")
async def mover_token(sid, data):
    id_partida = data.get("id_partida")
    if not id_partida:
        return
    token_id = data.get("id")
    for token in tokens_por_partida.get(id_partida, []):
        if token["id"] == token_id:
            token["x"] = data["x"]
            token["y"] = data["y"]
            await sio.emit("token-movido", token, room=id_partida)
            break


class LoginRequest(BaseModel):
    nombre: str
    contrasena: str

@app.post("/login")
def login(data: LoginRequest):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Usuario WHERE nombre = %s", (data.nombre,))
    user = cursor.fetchone()
    conn.close()
    if not user or not bcrypt.checkpw(data.contrasena.encode(), user['contrasena'].encode()):
        raise HTTPException(status_code=401, detail="Usuario o contraseña incorrectos")
    return {
        "id_usuario": user['id_usuario'],
        "nombre": user['nombre'],
        "es_admin": user['es_admin'],
        "email": user['email'],
        "avatar_url": f"{API_BASE_URL}/avatar/{user['email']}"
    }

@app.get("/ping")
def ping():
    return {"msg": "pong"}

class LoginRequest(BaseModel):
    nombre: str
    contrasena: str

@app.post("/login")
def login(data: LoginRequest):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Usuario WHERE nombre = %s", (data.nombre,))
    user = cursor.fetchone()
    conn.close()

    if not user or not bcrypt.checkpw(data.contrasena.encode(), user['contrasena'].encode()):
        raise HTTPException(status_code=401, detail="Usuario o contraseña incorrectos")

    return {
        "id_usuario": user['id_usuario'],
        "nombre": user['nombre'],
        "es_admin": user['es_admin'],
        "email": user['email'],
        "avatar_url": f"{API_BASE_URL}/avatar/{user['email']}"
    }

@app.get("/ping")
def ping():
    return {"msg": "pong"}

@app.get("/avatar/{email}")
def get_avatar(email: str):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT avatar, avatar_mime FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()
    conn.close()
    if user and user["avatar"]:
        return Response(content=user["avatar"], media_type=user["avatar_mime"])
    raise HTTPException(status_code=404, detail="Avatar no encontrado")

@app.get("/partidas")
def get_partidas():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT p.id_partida, p.nombre, p.descripcion, p.dias_semana, p.horario, p.codigo_invitacion,
               p.imagen, p.imagen_mime, p.id_master,
               (SELECT COUNT(*) FROM JugadoresEnPartida j WHERE j.id_partida = p.id_partida) + 1 AS numero_jugadores
        FROM Partida p
    """)
    
    partidas = cursor.fetchall()
    conn.close()

    for partida in partidas:
        # Convertir horario a string legible
        horario = partida.get("horario")
        if isinstance(horario, int): 
            horas = horario // 3600
            minutos = (horario % 3600) // 60
            partida["horario"] = f"{horas:02d}:{minutos:02d}"
        elif isinstance(horario, time):
            partida["horario"] = horario.strftime("%H:%M:%S")
        elif horario is not None:
            partida["horario"] = str(horario)

        # Imagen
        if partida.get("imagen"):
            partida["imagen_url"] = f"{API_BASE_URL}/imagen_partida/{partida['id_partida']}"
        else:
            partida["imagen_url"] = None

        partida.pop("imagen", None)
        partida.pop("imagen_mime", None)

    return partidas


@app.get("/imagen_partida/{id_partida}")
def get_imagen_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT imagen, imagen_mime FROM Partida WHERE id_partida = %s", (id_partida,))
    partida = cursor.fetchone()
    conn.close()
    if partida and partida["imagen"]:
        return Response(content=partida["imagen"], media_type=partida["imagen_mime"])
    raise HTTPException(status_code=404, detail="Imagen no encontrada")


from datetime import time

@app.get("/mis-partidas")
def obtener_mis_partidas(email: str = Query(...)):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener ID del usuario
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    id_usuario = user['id_usuario']

    # Consulta con subconsulta para contar jugadores
    query = """
        SELECT p.id_partida, p.nombre, p.descripcion, p.dias_semana, p.horario, 
               p.codigo_invitacion, p.id_master, p.imagen, p.imagen_mime,
               (SELECT COUNT(*) FROM JugadoresEnPartida j WHERE j.id_partida = p.id_partida) + 1 AS numero_jugadores
        FROM Partida p
        WHERE p.id_partida IN (
            SELECT pep.id_partida FROM PersonajeEnPartida pep WHERE pep.id_usuario = %s
            UNION
            SELECT jep.id_partida FROM JugadoresEnPartida jep WHERE jep.id_usuario = %s
        )
    """
    cursor.execute(query, (id_usuario, id_usuario))
    partidas = cursor.fetchall()
    conn.close()

    # Formatear resultados
    for partida in partidas:
        horario = partida.get("horario")
        if isinstance(horario, int):
            horas = horario // 3600
            minutos = (horario % 3600) // 60
            partida["horario"] = f"{horas:02d}:{minutos:02d}"
        elif isinstance(horario, time):
            partida["horario"] = horario.strftime("%H:%M:%S")
        elif horario is not None:
            partida["horario"] = str(horario)

        if partida.get("imagen"):
            partida["imagen_url"] = f"{API_BASE_URL}/imagen_partida/{partida['id_partida']}"
        else:
            partida["imagen_url"] = None

        partida.pop("imagen", None)
        partida.pop("imagen_mime", None)

    return partidas

@app.get("/partida")
def obtener_partida(id: int = Query(...)):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Partida WHERE id_partida = %s", (id,))
    partida = cursor.fetchone()
    conn.close()

    if not partida:
        raise HTTPException(status_code=404, detail="Partida no encontrada")

    return partida

@app.get("/imagen_partida/{id_partida}")
def get_imagen_partida(id_partida: int):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT imagen, imagen_mime FROM Partida WHERE id_partida = %s", (id_partida,))
    partida = cursor.fetchone()
    conn.close()

    if partida and partida["imagen"]:
        return Response(content=partida["imagen"], media_type=partida["imagen_mime"])
    else:
        raise HTTPException(status_code=404, detail="Imagen no encontrada")

class LoginRequest(BaseModel):
    nombre: str
    contrasena: str
    

@app.post("/borrar-usuario")
def borrar_usuario(data: dict = Body(...)):
    email = data.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email requerido")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM Usuario WHERE email = %s", (email,))
    conn.commit()
    conn.close()

    return {"mensaje": "Usuario eliminado correctamente"}



@app.post("/solicitar-reset")
def solicitar_reset(data: dict):
    email = data.get("email", "").strip()  # Elimina espacios en blanco

    if not email:
        raise HTTPException(status_code=400, detail="Email requerido")

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    token = secrets.token_hex(32)
    expiracion = int(time.time()) + 86400  # 86400 segundos = 1 día

    print(f"[DEBUG] Email: {email}")
    print(f"[DEBUG] Token generado: {token}")
    print(f"[DEBUG] Expira en: {expiracion}")

    try:
        cursor.execute("""
            UPDATE Usuario
            SET reset_token = %s, reset_token_expira = %s
            WHERE email = %s
        """, (token, expiracion, email))
        conn.commit()
    except Exception as e:
        conn.rollback()
        print(f"[ERROR] No se pudo guardar el token: {e}")
        raise HTTPException(status_code=500, detail="Error interno al guardar el token")
    finally:
        conn.close()

    print("Enlace para reestablecer contraseña:", token)

    return { "mensaje": "Correo de recuperación enviado" }

@app.post("/reestablecer-contrasena")
def reestablecer_contrasena(data: dict):
    token = data.get("token")
    nueva = data.get("nueva")

    if not token or not nueva:
        raise HTTPException(status_code=400, detail="Faltan campos")

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM Usuario WHERE reset_token = %s", (token,))
    user = cursor.fetchone()

    if not user:
        raise HTTPException(status_code=400, detail="Token inválido")

    tiempo_actual = int(time.time())
    expiracion = user["reset_token_expira"]

    if not expiracion or tiempo_actual > expiracion:
        cursor.execute("""
            UPDATE Usuario SET reset_token = NULL, reset_token_expira = NULL
            WHERE reset_token = %s
        """, (token,))
        conn.commit()
        conn.close()
        raise HTTPException(status_code=400, detail="El enlace ha expirado. Solicita uno nuevo.")

    hashpw = bcrypt.hashpw(nueva.encode(), bcrypt.gensalt())

    cursor.execute("""
        UPDATE Usuario
        SET contrasena = %s, reset_token = NULL, reset_token_expira = NULL
        WHERE reset_token = %s
    """, (hashpw, token))

    conn.commit()
    conn.close()

    return { "mensaje": "Contraseña actualizada con éxito" }

@app.post("/registro")
def registro(data: dict = Body(...)):
    nombre = data.get("nombre")
    email = data.get("email")
    contrasena = data.get("contrasena")

    if not nombre or not email or not contrasena:
        raise HTTPException(status_code=400, detail="Faltan campos")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM Usuario WHERE email = %s OR nombre = %s", (email, nombre))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=409, detail="El usuario ya existe")

    hashpw = bcrypt.hashpw(contrasena.encode(), bcrypt.gensalt()).decode()

    ruta_avatar = os.path.join("..", "public", "images", "avatar-generico.png")
    try:
        with open(ruta_avatar, "rb") as f:
            avatar_binario = f.read()
        mime_type = "image/png"
    except Exception:
        avatar_binario = None
        mime_type = None

    cursor.execute(
        "INSERT INTO Usuario (nombre, email, contrasena, avatar, avatar_mime) VALUES (%s, %s, %s, %s, %s)",
        (nombre, email, hashpw, avatar_binario, mime_type)
    )
    conn.commit()
    conn.close()

    return {"mensaje": "Usuario registrado correctamente"}

@app.post("/actualizar-perfil")
async def actualizar_perfil(
    nombre: Optional[str] = Form(None),
    email: str = Form(...), 
    avatar: Optional[UploadFile] = File(None)
):
    conn = get_connection()
    cursor = conn.cursor()

    update_fields = []
    update_values = []

    if nombre:
        update_fields.append("nombre = %s")
        update_values.append(nombre)

    if avatar:
        contenido = await avatar.read()
        mime_type = avatar.content_type

        update_fields.append("avatar = %s")
        update_values.append(contenido)

        update_fields.append("avatar_mime = %s")
        update_values.append(mime_type)

    if not update_fields:
        conn.close()
        raise HTTPException(status_code=400, detail="Nada que actualizar")

    update_query = f"""
        UPDATE Usuario
        SET {', '.join(update_fields)}
        WHERE email = %s
    """
    update_values.append(email)

    cursor.execute(update_query, tuple(update_values))
    conn.commit()
    conn.close()

    return {"mensaje": "Perfil actualizado correctamente"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(sio_app, host="0.0.0.0", port=8000)

    
    
    
    
    
    