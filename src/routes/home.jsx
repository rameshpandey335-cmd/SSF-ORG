import { createFileRoute } from "@tanstack/react-router";
import Home from "../pages/Home";

// Second public URL for the home page. Platforms cache a share preview per URL,
// so when "/" already holds an old card this gives a fresh link to share; "/"
// stays canonical.
export const Route = createFileRoute("/home")({
    component: Home,
});
