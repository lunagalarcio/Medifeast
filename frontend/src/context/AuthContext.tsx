import React, { createContext, useContext, useState } from 'react';

// 1. Tipo de datos que maneja el contexto
type AuthContextType = {
  userId: number | null;
  setUserId: (id: number | null) => void;
};

// 2. Crear el contexto
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 3. Proveedor del contexto
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [userId, setUserId] = useState<number | null>(null);

  return (
    <AuthContext.Provider value={{ userId, setUserId }}>
      {children}
    </AuthContext.Provider>
  );
};

// 4. Hook personalizado para acceder fácilmente al contexto
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};
