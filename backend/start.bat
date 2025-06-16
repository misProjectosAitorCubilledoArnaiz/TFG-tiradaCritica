@echo off
call venv\Scripts\activate
python -m uvicorn main:sio_app --reload
pause
