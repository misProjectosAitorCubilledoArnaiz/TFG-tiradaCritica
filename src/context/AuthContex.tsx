import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Tipo que representa al usuario autenticado
type Usuario = {
  id_usuario: number;
  nombre: string;
  esAdmin: boolean;
  email: string;
  avatar_url: string;
};

// Tipo del contexto de autenticación que incluye el usuario y funciones de control
type AuthContextType = {
  usuario: Usuario | null;
  login: (usuario: Usuario) => void;
  logout: () => void;
  actualizarUsuario: (datos: Partial<Usuario>) => void;
};

// Crear el contexto con valores iniciales por defecto
const AuthContext = createContext<AuthContextType>({
  usuario: null,
  login: () => {},
  logout: () => {},
  actualizarUsuario: () => {}
});

// Proveedor de contexto para envolver la aplicación y compartir el estado de autenticación
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  // Al cargar el componente, intenta recuperar el usuario guardado en localStorage
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado)); // Si existe, lo parsea y carga al estado
      } catch {
        localStorage.removeItem('usuario'); // Si hay error al parsear, lo limpia
      }
    }
  }, []);

  // Función para iniciar sesión: guarda el usuario en el estado y localStorage
  const login = (usuario: Usuario) => {
    setUsuario(usuario);
    localStorage.setItem('usuario', JSON.stringify(usuario));
  };

  // Función para cerrar sesión: limpia el estado y localStorage
  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('usuario');
  };

  // Función para actualizar los datos del usuario sin perder los ya existentes
  const actualizarUsuario = (datos: Partial<Usuario>) => {
    if (usuario) {
      const actualizado = { ...usuario, ...datos }; // Fusiona los datos nuevos con los actuales
      setUsuario(actualizado);
      localStorage.setItem('usuario', JSON.stringify(actualizado));
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para acceder fácilmente al contexto de autenticación
export const useAuth = () => useContext(AuthContext);
