"use client";

import { useUser } from "@/hooks/useUser";

const Feed = () => {
  const { id, name } = useUser();

  return (
    <div>
      {name} - {id}
    </div>
  );
};

export default Feed;
