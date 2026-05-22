import React, { createContext, useContext, useState } from 'react';

console.log('[MEDIFEAST] AuthContext.tsx loaded');

type AuthContextType = {
  userId: number | null;
  setUserId: (id: number | null) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

console.log('[MEDIFEAST] AuthContext created');

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  console.log('[MEDIFEAST] AuthProvider rendering');
  const [userId, setUserId] = useState<number | null>(null);

  console.log('[MEDIFEAST] AuthProvider state initialized');

  return (
    <AuthContext.Provider value={{ userId, setUserId }}>
      {children}
    </AuthContext.Provider>
  );
};

console.log('[MEDIFEAST] AuthProvider defined');

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};
