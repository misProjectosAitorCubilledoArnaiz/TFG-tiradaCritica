import time
import threading
from db import get_connection

def limpiar_tokens_expirados():
    tiempo_actual = int(time.time())

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE Usuario
        SET reset_token = NULL, reset_token_expira = NULL
        WHERE reset_token_expira IS NOT NULL AND reset_token_expira < %s
    """, (tiempo_actual,))

    conn.commit()
    conn.close()

def limpiar_tokens_expirados_periodicamente():
    def tarea():
        while True:
            limpiar_tokens_expirados()
            print("[Limpieza] Tokens expirados limpiados automáticamente.")
            time.sleep(86400)  # 86400 segundos = 24 horas

    hilo = threading.Thread(target=tarea, daemon=True)
    hilo.start()