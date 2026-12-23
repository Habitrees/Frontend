import type { RouteObject } from "react-router-dom";
import { ReportsPage } from "./ReportsPage";

export const reportsRoute: RouteObject = {
  path: "/reports",
  element: <ReportsPage />,
};
