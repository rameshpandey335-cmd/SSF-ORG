import { createFileRoute } from "@tanstack/react-router";
import FinancialLiteracyRegister from "../../pages/FinancialLiteracyRegister";

export const Route = createFileRoute("/financial-literacy/register")({
  component: FinancialLiteracyRegister,
});
