import {
  getAuth,
  Auth,
  createConnection,
  Connection,
  type getAuthOptions,
} from "home-assistant-js-websocket";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

// oxlint-disable-next-line typescript/no-unsafe-type-assertion
const VITE_HASS_URL = import.meta.env.VITE_HASS_URL as string;

type HassContextType = {
  auth: Auth;
  connection: Connection;
};

const hassContext = createContext<HassContextType | undefined>(undefined);

type Nullable<T> = { [K in keyof T]: T[K] | null };
const isContextValid = (v: Nullable<HassContextType>): v is HassContextType =>
  v !== null && "auth" in v && "connection" in v;

const authOptions = {
  hassUrl: VITE_HASS_URL,
  saveTokens: (data) => {
    if (data) {
      sessionStorage.setItem("hassAuthData", JSON.stringify(data));
    } else {
      sessionStorage.removeItem("hassAuthData");
    }
  },
  loadTokens: () => {
    const data = sessionStorage.getItem("hassAuthData");
    // oxlint-disable-next-line typescript/no-unsafe-return -- we trust the data we stored, and the Auth constructor will validate it
    return data !== "" && data !== null ? JSON.parse(data) : null;
  },
} satisfies getAuthOptions;

export const HassProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<Auth | null>(null);
  const [connection, setConnection] = useState<Connection | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    void initializeAuth();
  }, []);

  const initializeAuth = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const authResult = await getAuth(authOptions);
      const connectionResult = await createConnection({ auth: authResult });
      setAuth(authResult);
      setConnection(connectionResult);
      history.replaceState(null, "", window.location.pathname);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  };

  const contextValue = useMemo(() => ({ auth, connection }), [auth, connection]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error || !isContextValid(contextValue)) {
    return <div>Authentication Failed: {error?.message}</div>;
  }

  return <hassContext.Provider value={contextValue}>{children}</hassContext.Provider>;
};

export const useHass = () => {
  const context = useContext(hassContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
