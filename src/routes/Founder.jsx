import { createFileRoute } from "@tanstack/react-router";
import FounderPage from "../pages/FounderPage";

export const Route = createFileRoute("/Founder")({
  component: FounderPage,
});
