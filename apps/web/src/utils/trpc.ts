import type { AppRouter } from "@kastuli/api/routers/index";
import { env } from "@kastuli/env/web";
import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";

/** Shared React Query cache for typed API operations. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1 },
  },
});

const trpcClient = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: new URL("/trpc", env.VITE_SERVER_URL).toString(),
      fetch(url, options) {
        return fetch(url, { ...options, credentials: "include" });
      },
    }),
  ],
});

/** Typed tRPC query option factory used by React components. */
export const trpc = createTRPCOptionsProxy<AppRouter>({
  client: trpcClient,
  queryClient,
});
