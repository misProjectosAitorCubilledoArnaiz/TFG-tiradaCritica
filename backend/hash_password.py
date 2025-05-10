import bcrypt

# Cambia esta variable por la contraseña que quieras hashear
password_plana = "1234"

# Generar el hash
hashed = bcrypt.hashpw(password_plana.encode(), bcrypt.gensalt())

# Imprimir el resultado
print("Contraseña original:", password_plana)
print("Hash bcrypt:", hashed.decode())
