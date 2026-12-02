import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import GardenPage from "../features/garden/GardenPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/garden",
    element: <GardenPage />,
  },
]);
