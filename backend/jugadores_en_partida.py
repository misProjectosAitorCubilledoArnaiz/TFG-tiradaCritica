from fastapi import APIRouter, HTTPException, Query
from db import get_connection

router = APIRouter()

@router.post("/unirse-a-partida")
def unirse_a_partida(email: str = Query(...), codigo: str = Query(...)):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    # Obtener id_usuario
    cursor.execute("SELECT id_usuario FROM Usuario WHERE email = %s", (email,))
    user = cursor.fetchone()
    if not user:
        conn.close()
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    id_usuario = user['id_usuario']

    # Obtener la partida por código
    cursor.execute("SELECT id_partida FROM Partida WHERE codigo_invitacion = %s", (codigo,))
    partida = cursor.fetchone()
    if not partida:
        conn.close()
        raise HTTPException(status_code=404, detail="Código de invitación no válido")
    id_partida = partida['id_partida']

    # Verificar si ya está en la partida
    cursor.execute("SELECT * FROM JugadoresEnPartida WHERE id_partida = %s AND id_usuario = %s", (id_partida, id_usuario))
    if cursor.fetchone():
        conn.close()
        return {"mensaje": "Ya estás en esta partida"}

    # Insertar jugador
    cursor.execute("INSERT INTO JugadoresEnPartida (id_partida, id_usuario) VALUES (%s, %s)", (id_partida, id_usuario))
    conn.commit()
    conn.close()
    return {"mensaje": "Te has unido a la partida correctamente"}
