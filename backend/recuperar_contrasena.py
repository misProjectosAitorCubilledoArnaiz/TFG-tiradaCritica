from fastapi import HTTPException
from pydantic import BaseModel, EmailStr
import aiosmtplib
from email.message import EmailMessage
import secrets
import os
from dotenv import load_dotenv
from db import get_connection

load_dotenv()

EMAIL_USER = os.getenv("EMAIL_USER")
EMAIL_PASS = os.getenv("EMAIL_PASS")



if EMAIL_USER is None or EMAIL_PASS is None:
    raise RuntimeError("EMAIL_USER o EMAIL_PASS no están definidos. Verifica el archivo .env")

reset_tokens = {}

class RecuperacionRequest(BaseModel):
    email: EmailStr

async def manejar_recuperacion(data: RecuperacionRequest):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT * FROM Usuario WHERE email = %s", (data.email,))
    usuario = cursor.fetchone()
    conn.close()

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    token = secrets.token_urlsafe(32)
    reset_tokens[token] = data.email

    link = f"http://localhost:3000/reestablecer-contrasena/{token}"

    mensaje = EmailMessage()
    mensaje["From"] = EMAIL_USER
    mensaje["To"] = data.email
    mensaje["Subject"] = "Recuperación de contraseña"
    mensaje.set_content(f"Haz clic en este enlace para cambiar tu contraseña:\n\n{link}")

    try:
        await aiosmtplib.send(
            mensaje,
            hostname="smtp.gmail.com",
            port=587,
            start_tls=True,
            username=EMAIL_USER,
            password=EMAIL_PASS
        )
    except Exception as e:
        print(f"Error al enviar correo: {e}")
        raise HTTPException(status_code=500, detail="No se pudo enviar el correo")

    return {"mensaje": "Correo enviado"}