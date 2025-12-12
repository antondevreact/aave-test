import { createContext, useContext, useState, ReactNode, useMemo } from "react";

interface TokenContextType {
  selectedToken: string;
  setSelectedToken: (token: string) => void;
}

const TokenContext = createContext<TokenContextType | undefined>(undefined);

export function TokenProvider({ children }: { children: ReactNode }) {
  const [selectedToken, setSelectedToken] = useState("");

  const value = useMemo(
    () => ({
      selectedToken,
      setSelectedToken,
    }),
    [selectedToken]
  );

  return (
    <TokenContext.Provider value={value}>{children}</TokenContext.Provider>
  );
}

export function useToken() {
  const context = useContext(TokenContext);

  if (!context) {
    throw new Error("useToken must be used within TokenProvider");
  }

  return context;
}
