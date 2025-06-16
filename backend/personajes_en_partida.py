from fastapi import APIRouter, Query, HTTPException
from db import get_connection

router = APIRouter()

# Endpoint que devuelve todos los personajes asignados a una partida específica
@router.get("/personajes-de-partida")
def personajes_de_partida(id_partida: int = Query(...)):
    # Conectarse a la base de datos
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener los personajes que están vinculados a la partida proporcionada
    cursor.execute("""
        SELECT p.id_personaje, p.nombre, p.clase, p.nivel, p.ficha_json
        FROM Personaje p
        JOIN PersonajeEnPartida pep ON p.id_personaje = pep.id_personaje
        WHERE pep.id_partida = %s
    """, (id_partida,))
    
    personajes = cursor.fetchall()  # Recuperar resultados

    conn.close()  # Cerrar la conexión a la base de datos
    return personajes  # Devolver la lista de personajes vinculados a la partida
