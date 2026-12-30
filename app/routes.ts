import { Outlet } from "react-router-dom";
import Home from "./components/home/Home";
import HomeOverview from "./components/home/HomeOverview";
import Settings from "./components/home/Settings";
import UserProfile from "./components/user/UserProfile";
import OrganisationsPage from "./components/organisation/OrganisationsPage";
import InvitationsPage from "./components/organisation/InvitationsPage";
import CreateOrganisationPage from "./components/organisation/CreateOrganisationPage";

const routes = [
  {
    path: "/",
    Component: Home,
    children: [
      { path: "", Component: HomeOverview },
      { path: "profile", Component: UserProfile },
      {
        path: "organisations",
        Component: Outlet,
        children: [
          { path: "", Component: OrganisationsPage },
          { path: "create", Component: CreateOrganisationPage },
        ],
      },
      { path: "invitations", Component: InvitationsPage },
      { path: "settings", Component: Settings },
    ],
  }
];

export default routes;
