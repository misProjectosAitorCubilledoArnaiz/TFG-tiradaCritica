import os
import mimetypes
import mysql.connector

# Ruta de la imagen genérica
ruta_imagen = os.path.abspath(os.path.join("..", "public", "images", "partida-imagen-generica.png"))

# Detecta tipo MIME automáticamente
mime_type, _ = mimetypes.guess_type(ruta_imagen)
if not mime_type:
    mime_type = "image/png"

# Verifica que la imagen exista
if not os.path.exists(ruta_imagen):
    print(f"❌ No se encontró la imagen en: {ruta_imagen}")
    exit(1)

# Lee la imagen binaria
with open(ruta_imagen, "rb") as f:
    imagen = f.read()

# Conexión a la base de datos
conn = mysql.connector.connect(
    host="localhost",
    user="root",         # ⚙️ Ajusta si es necesario
    password="",
    database="tiradacritica"
)
cursor = conn.cursor()

# Aplica la imagen a todas las partidas sin imagen
query = """
    UPDATE Partida
    SET imagen = %s, imagen_mime = %s
    WHERE imagen IS NULL
"""
cursor.execute(query, (imagen, mime_type))
conn.commit()

print(f"✅ Imagen genérica aplicada a {cursor.rowcount} partida(s) sin imagen.")

cursor.close()
conn.close()
