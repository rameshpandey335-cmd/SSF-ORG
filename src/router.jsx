import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import NotFoundPage from "./components/NotFoundPage";
import RouteErrorFallback from "./components/RouteErrorFallback";

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
  // Links and bookmarks use both /admin and /Admin; without this the capitalised
  // URL falls through to the home page instead of the admin login.
  caseSensitive: false,
  // Chunk names change on every deploy; without this an open tab can still hold
  // a preloaded route pointing at a now-deleted chunk and throw
  // "Failed to fetch dynamically imported module" until a manual refresh.
  defaultPreloadStaleTime: 0,
  // Unknown URLs render a real 404 with noindex instead of a copy of the home page.
  defaultNotFoundComponent: NotFoundPage,
  // A route chunk deleted by a new deploy is the usual cause here, so the
  // fallback reloads instead of showing the raw "Failed to fetch dynamically
  // imported module" text to the office.
  defaultErrorComponent: RouteErrorFallback,
});
