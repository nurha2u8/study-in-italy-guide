import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/cents-tracker")({
  component: () => <Navigate to="/cents-seat-tracker" replace />,
});
