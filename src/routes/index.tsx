import { like, useLiveQuery } from "@tanstack/react-db";
import { useState } from "react";

import { useDbCollections } from "../dbCollections/DbCollectionProvider";

export default function Index() {
  const { entitiesCollection } = useDbCollections();

  const [filter, setFilter] = useState("");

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
        value={filter}
        onChange={(e) => {
          setFilter(e.target.value);
        }}
        placeholder="Filter entities"
      />
      <ul>
        {data.map((todo) => (
          <li key={todo.id}>
            {todo.id} || {todo.state}
          </li>
        ))}
      </ul>
    </>
  );
}
