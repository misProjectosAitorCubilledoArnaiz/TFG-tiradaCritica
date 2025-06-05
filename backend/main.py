import os
import time
import secrets
import bcrypt


from typing import Optional

from fastapi import FastAPI, Request, HTTPException, UploadFile, File, Form, Body, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from contextlib import asynccontextmanager


from db import get_connection
from recuperar_contrasena import RecuperacionRequest, manejar_recuperacion
from limpieza import limpiar_tokens_expirados, limpiar_tokens_expirados_periodicamente

from crear_partida import router as crear_partida_router
from crear_personaje import router as crear_personaje_router
from mis_personajes import router as mis_partidas_router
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


@asynccontextmanager
async def lifespan(app: FastAPI):
    limpiar_tokens_expirados()
    limpiar_tokens_expirados_periodicamente()  
    yield

app = FastAPI(lifespan=lifespan)

@app.post("/solicitar-recuperacion")
async def solicitar_recuperacion(data: RecuperacionRequest):
    return await manejar_recuperacion(data)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/partidas")
def get_partidas():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM Partida")
    partidas = cursor.fetchall()
    conn.close()

    for partida in partidas:
        if partida["imagen"]:
            partida["imagen_url"] = f"http://localhost:8000/imagen_partida/{partida['id_partida']}"
        else:
            partida["imagen_url"] = None

        partida.pop("imagen", None)
        partida.pop("imagen_mime", None)

    return partidas

from fastapi.responses import Response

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
    
@app.post("/login")
def login(data: LoginRequest):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute("SELECT * FROM Usuario WHERE nombre = %s", (data.nombre,))
    user = cursor.fetchone()

    conn.close()

    if not user:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")

    if not bcrypt.checkpw(data.contrasena.encode(), user['contrasena'].encode()):
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")

    return {
        "id_usuario": user['id_usuario'],
        "nombre": user['nombre'],
        "es_admin": user['es_admin'],
        "email": user['email'],  
        "avatar_url": f"http://localhost:8000/avatar/{user['email']}"
    }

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

    # Actualizar nombre si se envía
    if nombre:
        update_fields.append("nombre = %s")
        update_values.append(nombre)

    # Guardar imagen si se sube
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



from fastapi.responses import Response

@app.get("/avatar/{email}")
def get_avatar(email: str):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT avatar, avatar_mime FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()
    conn.close()

    if user and user["avatar"]:
        return Response(content=user["avatar"], media_type=user["avatar_mime"])
    else:
        raise HTTPException(status_code=404, detail="Avatar no encontrado")
    
    
from fastapi import Query

@app.get("/mis-partidas")
def obtener_mis_partidas(email: str = Query(...)):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    id_usuario = user['id_usuario']

    query = """
        SELECT DISTINCT p.id_partida, p.nombre, p.descripcion, p.dias_semana, p.horario, p.codigo_invitacion, p.id_master
        FROM Partida p
        JOIN PersonajeEnPartida pep ON p.id_partida = pep.id_partida
        WHERE pep.id_usuario = %s

        UNION

        SELECT DISTINCT p.id_partida, p.nombre, p.descripcion, p.dias_semana, p.horario, p.codigo_invitacion, p.id_master
        FROM Partida p
        JOIN JugadoresEnPartida jep ON p.id_partida = jep.id_partida
        WHERE jep.id_usuario = %s
    """
    cursor.execute(query, (id_usuario, id_usuario))
    partidas = cursor.fetchall()
    conn.close()

    return partidas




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

    # Hash de la contraseña
    hashpw = bcrypt.hashpw(contrasena.encode(), bcrypt.gensalt()).decode()

    # Leer avatar por defecto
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

    # Verificamos si existe el usuario con ese email
    cursor.execute("SELECT * FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    # Generamos el token y su expiración (24 horas)
    token = secrets.token_hex(32)
    expiracion = int(time.time()) + 86400  # 86400 segundos = 1 día

    # Mostramos en consola para depurar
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
        # Token expirado: lo eliminamos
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

app.include_router(crear_partida_router)
app.include_router(crear_personaje_router)
app.include_router(mis_partidas_router)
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