@echo off
call venv\Scripts\activate
uvicorn main:sio_app --host 0.0.0.0 --port 8000
pause