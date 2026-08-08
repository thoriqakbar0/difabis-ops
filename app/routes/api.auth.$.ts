import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { createAuth } from "~/lib/auth.server";

/** Handle Better Auth read requests. */
export function loader({ context, request }: LoaderFunctionArgs) {
  return createAuth(context.cloudflare.env).handler(request);
}

/** Handle Better Auth mutation requests. */
export function action({ context, request }: ActionFunctionArgs) {
  return createAuth(context.cloudflare.env).handler(request);
}
