import type { RouteObject } from "react-router-dom";
import { GroupsPage } from "../groups/GroupsPage";

export const CREATE_GROUP_PATH = "/create-group" as const;
export const createGroupRoute: RouteObject = { path: CREATE_GROUP_PATH, element: <GroupsPage openCreateOnRoute /> };
