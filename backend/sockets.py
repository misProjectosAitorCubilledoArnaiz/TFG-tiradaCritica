import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware import Middleware
from starlette.routing import Mount
from socketio import ASGIApp

sio = socketio.AsyncServer(cors_allowed_origins='*', async_mode='asgi')
app = FastAPI()
sio_app = ASGIApp(sio, other_asgi_app=app)

tokens_por_partida = {}

@sio.event
async def connect(sid, environ):
    print(f"Cliente conectado: {sid}")

@sio.on("join_partida")
async def join_partida(sid, id_partida):
    await sio.enter_room(sid, id_partida)
    print(f"{sid} se unió a la partida {id_partida}")
    # Enviar estado actual del tablero
    tokens = tokens_por_partida.get(id_partida, [])
    await sio.emit("estado-tablero", tokens, room=id_partida)

@sio.on("nuevo-token")
async def nuevo_token(sid, data):
    print("Nuevo token recibido:", data)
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

@sio.event
async def disconnect(sid):
    print(f"Cliente desconectado: {sid}")
