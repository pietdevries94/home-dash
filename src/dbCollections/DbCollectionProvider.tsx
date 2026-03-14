import { createCollection, type Collection } from "@tanstack/db";
import type { HassConfig } from "home-assistant-js-websocket";
import { createContext, useContext, useMemo } from "react";

import {
  hassCollectionOptions,
  type HassEntityWithDomain,
  type HassFlatDomainService,
} from "../hass/hassCollectionOptions";
import { useHass } from "../hass/HassProvider";

type DbCollectionContextType = {
  entitiesCollection: Collection<HassEntityWithDomain>;
  servicesCollection: Collection<HassFlatDomainService>;
  configCollection: Collection<HassConfig>;
};

const dbCollectionContext = createContext<DbCollectionContextType | undefined>(undefined);

export const DbCollectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { connection } = useHass();

  const entitiesCollection = createCollection(
    hassCollectionOptions({
      connection,
      type: "entities",
    }),
  );

  const servicesCollection = createCollection(
    hassCollectionOptions({
      connection,
      type: "services",
    }),
  );

  const configCollection = createCollection(
    hassCollectionOptions({
      connection,
      type: "config",
    }),
  );

  const contextValue = useMemo(
    () => ({ entitiesCollection, servicesCollection, configCollection }),
    [entitiesCollection, servicesCollection, configCollection],
  );

  return (
    <dbCollectionContext.Provider value={contextValue}>{children}</dbCollectionContext.Provider>
  );
};

export const useDbCollections = () => {
  const context = useContext(dbCollectionContext);
  if (context === undefined) {
    throw new Error("useDbCollections must be used within a DbCollectionProvider");
  }
  return context;
};
