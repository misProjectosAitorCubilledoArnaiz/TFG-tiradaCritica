import React, { createContext, useContext, useState, ReactNode } from 'react';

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
  actualizarUsuario: (datos: Partial<Usuario>) => void; // 👈 nueva función
};

const AuthContext = createContext<AuthContextType>({
  usuario: null,
  login: () => {},
  logout: () => {},
  actualizarUsuario: () => {}
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const login = (usuario: Usuario) => setUsuario(usuario);
  const logout = () => setUsuario(null);

  const actualizarUsuario = (datos: Partial<Usuario>) => {
    if (usuario) {
      setUsuario({ ...usuario, ...datos });
    }
  };

  return (
    <AuthContext.Provider value={{ usuario, login, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
