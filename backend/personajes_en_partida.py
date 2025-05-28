from fastapi import APIRouter, Query, HTTPException
from db import get_connection

router = APIRouter()

@router.get("/personajes-de-partida")
def personajes_de_partida(id_partida: int = Query(...)):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT p.id_personaje, p.nombre, p.clase, p.nivel, p.ficha_json
        FROM Personaje p
        JOIN PersonajeEnPartida pep ON p.id_personaje = pep.id_personaje
        WHERE pep.id_partida = %s
    """, (id_partida,))
    personajes = cursor.fetchall()

    conn.close()
    return personajes