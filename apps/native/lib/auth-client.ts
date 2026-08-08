import { expoClient } from "@better-auth/expo/client";
import { env } from "@kastuli/env/native";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";

const NATIVE_SCHEME = "kastuli";

/** Better Auth client with encrypted native session storage and deep-link support. */
export const authClient = createAuthClient({
  baseURL: env.EXPO_PUBLIC_SERVER_URL,
  plugins: [
    expoClient({
      scheme: NATIVE_SCHEME,
      storagePrefix: NATIVE_SCHEME,
      storage: SecureStore,
    }),
  ],
});
