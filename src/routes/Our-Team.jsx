import { createFileRoute } from "@tanstack/react-router";
import Team from "../pages/Team";

// Public, readable alias of /Team. Platforms cache a preview per URL, so a page
// that has already been shared once needs a second URL; /Team stays canonical.
export const Route = createFileRoute("/Our-Team")({
    component: Team,
});
