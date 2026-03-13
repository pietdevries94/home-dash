import { like, useLiveQuery } from "@tanstack/react-db";
import { callService } from "home-assistant-js-websocket";
import { useState } from "react";

import { useDbCollections } from "../dbCollections/DbCollectionProvider";
import { useHass } from "../hass/HassProvider";

export default function Index() {
  const { connection } = useHass();
  const onClick = () =>
    void callService(connection, "light", "toggle", {
      entity_id: "light.woonkamer_plafondlamp_voor",
    });

  const [filter, setFilter] = useState("");

  const { entitiesCollection } = useDbCollections();

  const { data, isLoading } = useLiveQuery(
    (q) =>
      q
        .from({ entities: entitiesCollection })
        .where(({ entities }) => like(entities.entity_id, `%${filter}%`))
        .select(({ entities }) => ({ id: entities.entity_id, state: entities.state })),
    [filter],
  );

  if (isLoading) return <div>Loading...</div>;

  return (
    <>
      <input
        className="bg-amber-100 p-2"
        value={filter}
        onChange={(e) => {
          setFilter(e.target.value);
        }}
        placeholder="Filter entities"
      />
      <button onClick={onClick} className="ml-4 border-blue-400 bg-blue-100 p-2">
        Toggle on woonkamer plafondlamp voor
      </button>
      <ul className="mt-4">
        {data.map((todo) => (
          <li key={todo.id}>
            {todo.id} || {todo.state}
          </li>
        ))}
      </ul>
    </>
  );
}
