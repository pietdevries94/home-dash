import type { CollectionConfig, SyncConfig } from "@tanstack/db";
import {
  subscribeEntities,
  subscribeConfig,
  subscribeServices,
  type Connection,
  type HassEntity,
  type HassConfig,
  type HassService,
  type UnsubscribeFunc,
} from "home-assistant-js-websocket";

export type HassFlatDomainService = HassService & { domain: string; target_name: string };
export type HassEntityWithDomain = HassEntity & { domain: string };

interface TypesMap {
  entities: { bulk: { [key: string]: HassEntityWithDomain }; single: HassEntityWithDomain };
  config: { bulk: { [key: string]: HassConfig }; single: HassConfig };
  services: { bulk: { [key: string]: HassFlatDomainService }; single: HassFlatDomainService };
}

type CollectionType = keyof TypesMap;

interface HassCollectionConfig<K extends CollectionType> {
  connection: Connection;
  type: K;
}

const getGetKey = <K extends CollectionType>(
  type: K,
): ((item: TypesMap[K]["single"]) => string) => {
  const getKeyMap: {
    [L in CollectionType]: (item: TypesMap[L]["single"]) => string;
  } = {
    entities: (item: HassEntityWithDomain) => item.entity_id,
    config: (_item: HassConfig) => "config",
    services: (item: HassFlatDomainService) => `${item.domain}.${item.target_name}`,
  };
  return getKeyMap[type];
};

const subscribe = <K extends CollectionType>(
  type: K,
  connection: Connection,
  onChange: (state: TypesMap[K]["bulk"], getKey: (entry: TypesMap[K]["single"]) => string) => void,
): UnsubscribeFunc => {
  switch (type) {
    case "entities":
      return subscribeEntities(connection, (state) => {
        const entities = Object.fromEntries(
          Object.entries(state).map(([entity_id, entity]) => {
            const domain = entity_id.split(".")[0];
            return [entity_id, { ...entity, domain } as HassEntityWithDomain];
          }),
        ) satisfies { [_: string]: HassEntityWithDomain };
        onChange(entities, getGetKey(type));
      });
    case "config":
      return subscribeConfig(connection, (state) => {
        onChange({ config: state }, getGetKey(type));
      });
    case "services":
      return subscribeServices(connection, (services) => {
        const getKey = getGetKey(type);
        const state = Object.fromEntries(
          Object.entries(services).flatMap(([domain, domainServices]) =>
            Object.entries(domainServices).map(([target_name, serviceData]) => {
              const service = Object.assign({ domain, target_name }, serviceData);
              return [getKey(service), service];
            }),
          ),
        ) satisfies { [_: string]: HassFlatDomainService };
        onChange(state, getKey);
      });
  }
};

export function hassCollectionOptions<
  K extends CollectionType,
  TItem extends TypesMap[K]["single"],
>(config: HassCollectionConfig<K>): CollectionConfig<TItem> {
  const getKey = getGetKey(config.type);

  const sync: SyncConfig<TItem>["sync"] = (params) => {
    const { collection, begin, write, commit, markReady } = params;
    let initialSync = true;

    const unsubscribe = subscribe(config.type, config.connection, (entities) => {
      begin();

      const seenMap = new Map<string, true>();

      Object.values(entities).forEach((entity: TItem) => {
        const key = getKey(entity);
        const type = collection.has(key) ? "update" : "insert";
        seenMap.set(key, true);
        write({ type, value: entity });
      });

      // Handle deletions
      collection.forEach((item: TItem) => {
        const key = getKey(item);
        if (!seenMap.has(key)) {
          write({ type: "delete", key });
        }
      });

      commit();
      if (initialSync) {
        initialSync = false;
        markReady();
      }
    });

    return unsubscribe;
  };

  return {
    id: config.type,
    getKey,
    sync: { sync, rowUpdateMode: "full" },
  };
}
