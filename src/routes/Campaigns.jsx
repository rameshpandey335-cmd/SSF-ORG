import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep the old URL working, but maintain one canonical Campaign page.
export const Route = createFileRoute("/Campaigns")({
  beforeLoad: () => {
    throw redirect({ to: "/Campaign" });
  },
});
