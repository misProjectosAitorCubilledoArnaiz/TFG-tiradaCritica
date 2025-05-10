import mysql.connector

# Lee la imagen genérica desde disco
with open("../public/images/avatar-generico.png", "rb") as f:
    imagen = f.read()
    mime = "image/png"

# Conexión a la base de datos
conn = mysql.connector.connect(
    host="localhost",
    user="root",          # ajusta según tu configuración
    password="",          # ajusta según tu configuración
    database="tiradacritica"
)
cursor = conn.cursor()

# Aplica la imagen a todos los usuarios que no tengan avatar
query = """
    UPDATE Usuario
    SET avatar = %s, avatar_mime = %s
    WHERE avatar IS NULL
"""
cursor.execute(query, (imagen, mime))
conn.commit()

print(f"Avatar por defecto aplicado a {cursor.rowcount} usuario(s).")

cursor.close()
conn.close()
