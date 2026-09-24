import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/** Parsed public configuration available to the React Router application. */
export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_SERVER_URL: z.url(),
  },
  runtimeEnv: import.meta.env,
  emptyStringAsUndefined: true,
});
