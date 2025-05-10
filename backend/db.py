import mysql.connector

def get_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",              # Cambialo si usás otro usuario
        password="",              # Tu contraseña de MySQL
        database="tiradacritica"
    )
