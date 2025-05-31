import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Usuario = {
  nombre: string;
  esAdmin: boolean;
  email: string;
  avatar_url: string;
};

type AuthContextType = {
  usuario: Usuario | null;
  login: (usuario: Usuario) => void;
  logout: () => void;
  actualizarUsuario: (datos: Partial<Usuario>) => void;
};

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  login: () => {},
  logout: () => {},
  actualizarUsuario: () => {}
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  // Cargar usuario desde localStorage al inicio
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch {
        localStorage.removeItem('usuario');
      }
    }
  }, []);

  const login = (usuario: Usuario) => {
    setUsuario(usuario);
    localStorage.setItem('usuario', JSON.stringify(usuario));
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem('usuario');
  };

  const actualizarUsuario = (datos: Partial<Usuario>) => {
    if (usuario) {
      const actualizado = { ...usuario, ...datos };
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

export const useAuth = () => useContext(AuthContext);
