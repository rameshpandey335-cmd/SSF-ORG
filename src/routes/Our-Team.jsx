import { createFileRoute } from "@tanstack/react-router";
import Team from "../pages/Team";

// Public, readable alias of /Team. A shared link on X (and some other
// platforms) keeps the preview it was first scraped with, so a page that has
// already been shared once needs a second URL. /Team stays canonical.
export const Route = createFileRoute("/Our-Team")({
    component: Team,
});
