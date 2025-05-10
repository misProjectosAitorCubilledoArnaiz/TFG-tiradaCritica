from fastapi import FastAPI,Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from db import get_connection
from pydantic import BaseModel
import bcrypt
from fastapi import UploadFile, File, Form, HTTPException
from typing import Optional
from fastapi import Body
import os
app = FastAPI()



# Habilitar CORS para poder conectar desde React (localhost:3000)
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
    return partidas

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
        "nombre": user['nombre'],
        "es_admin": user['es_admin'],
        "email": user['email'],  # 👈 Esto es lo que faltaba
        "avatar_url": f"http://localhost:8000/avatar/{user['email']}"
    }

from fastapi import FastAPI, Form, File, UploadFile, HTTPException
from typing import Optional
from db import get_connection

@app.post("/actualizar-perfil")
async def actualizar_perfil(
    nombre: Optional[str] = Form(None),
    email: str = Form(...),  # siempre necesario para saber a quién actualizar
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

    # Obtener el id del usuario por su email
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    id_usuario = user['id_usuario']

    # Obtener las partidas en las que participa
    query = """
        SELECT p.id_partida, p.nombre, p.descripcion, p.dias_semana, p.horario, p.codigo_invitacion
        FROM Partida p
        JOIN PersonajeEnPartida pep ON p.id_partida = pep.id_partida
        WHERE pep.id_usuario = %s
    """
    cursor.execute(query, (id_usuario,))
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