import { createFileRoute, redirect } from "@tanstack/react-router";

// Blog guides are only reachable from university names; the index redirects.
export const Route = createFileRoute("/blog/")({
  beforeLoad: () => {
    throw redirect({ to: "/universities" });
  },
});
