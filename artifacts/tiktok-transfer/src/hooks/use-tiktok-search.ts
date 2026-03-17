import { useState, useEffect } from "react";
import { useDebounce } from "use-debounce";
import { useSearchTikTokUser } from "@workspace/api-client-react";

export function useTikTokSearch(initialUsername: string = "") {
  const [username, setUsername] = useState(initialUsername);
  const [debouncedUsername] = useDebounce(username, 500);

  // We only enable the query if we have a non-empty debounced username
  // The generated hook from @workspace/api-client-react takes params and options
  const query = useSearchTikTokUser(
    { username: debouncedUsername },
    {
      query: {
        enabled: debouncedUsername.trim().length > 0,
        retry: false,
        staleTime: 1000 * 60 * 5, // Cache for 5 minutes to prevent spamming while typing
      },
    }
  );

  return {
    username,
    setUsername,
    debouncedUsername,
    ...query,
  };
}
