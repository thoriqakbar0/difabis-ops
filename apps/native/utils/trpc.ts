import type { AppRouter } from "@kastuli/api/routers/index";
import { env } from "@kastuli/env/native";
import { QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { Platform } from "react-native";

import { authClient } from "@/lib/auth-client";

/** React Query cache owned by the Expo application root. */
export const queryClient = new QueryClient();

const trpcClient = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: new URL("/trpc", env.EXPO_PUBLIC_SERVER_URL).toString(),
      fetch(url, options) {
        return fetch(url, {
          ...options,
          credentials: Platform.OS === "web" ? "include" : "omit",
        });
      },
      headers() {
        if (Platform.OS === "web") {
          return {};
        }

        const cookie = authClient.getCookie();
        return cookie ? { Cookie: cookie } : {};
      },
    }),
  ],
});

/** Typed tRPC query options shared by Expo screens. */
export const trpc = createTRPCOptionsProxy<AppRouter>({
  client: trpcClient,
  queryClient,
});
