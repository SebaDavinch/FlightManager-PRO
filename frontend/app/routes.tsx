import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { MainLayout } from "./components/layouts/MainLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AdminProtectedRoute } from "./components/AdminProtectedRoute";
import { GameProvider } from "./contexts/GameContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { PagesProvider } from "./contexts/PagesContext";
import { DeliveryProvider } from "./contexts/DeliveryContext";

import { Settings } from "./pages/Settings";
import Staff from "./pages/Staff";
import EmailTemplates from "./pages/EmailTemplates";
import { Admin } from "./pages/Admin";
import { LogoDownload } from "./components/LogoDownload";
import Profile from "./pages/Profile";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { CreateAirline } from "./pages/CreateAirline";
import Dashboard from "./pages/Dashboard";
import { Fleet } from "./pages/Fleet";
import { Routes } from "./pages/Routes";
import { Markets } from "./pages/Markets";
import { Finances } from "./pages/Finances";
import { Airline } from "./pages/Airline";
import { Airport } from "./pages/Airport";
import { Alliances } from "./pages/Alliances";
import { AllianceDetails } from "./pages/AllianceDetails";
import { MyAlliance } from "./pages/MyAlliance";
import { AircraftExplorer } from "./pages/AircraftExplorer";
import { LiveWorldMap } from "./pages/LiveWorldMap";
import { FlightScheduleBuilder } from "./pages/FlightScheduleBuilder";
import { RouteCreator } from "./pages/RouteCreator";
import { GlobalNews } from "./pages/GlobalNews";
import { Landing } from "./pages/Landing";
import { News } from "./pages/News";
import { Rules } from "./pages/Rules";
import { Support } from "./pages/Support";
import { Donate } from "./pages/Donate";
import { AccountProfile } from "./pages/AccountProfile";
import { AccountSettings } from "./pages/AccountSettings";
import { Leaderboard } from "./pages/Leaderboard";
import { AllianceLeaderboard } from "./pages/AllianceLeaderboard";
import { Wiki } from "./pages/Wiki";
import { AircraftRegistry } from "./pages/AircraftRegistry";

// Root component that wraps everything with providers
function RootLayout() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <GameProvider>
          <DeliveryProvider>
            <PagesProvider>
              <Outlet />
            </PagesProvider>
          </DeliveryProvider>
        </GameProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: "/landing",
        Component: Landing,
      },
      {
        path: "/news",
        Component: News,
      },
      {
        path: "/rules",
        Component: Rules,
      },
      {
        path: "/support",
        Component: Support,
      },
      {
        path: "/donate",
        Component: Donate,
      },
      {
        path: "/wiki",
        Component: Wiki,
      },
      {
        path: "/leaderboard",
        Component: Leaderboard,
      },
      {
        path: "/account",
        Component: AccountProfile,
      },
      {
        path: "/account-settings",
        Component: AccountSettings,
      },
      {
        path: "/login",
        Component: Login,
      },
      {
        path: "/register",
        Component: Register,
      },
      {
        path: "/create-airline",
        Component: CreateAirline,
      },
      {
        path: "/admin-panel",
        element: (
          <AdminProtectedRoute>
            <Admin />
          </AdminProtectedRoute>
        ),
      },
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        ),
        children: [
          { index: true, Component: Dashboard },
          { path: "fleet", Component: Fleet },
          { path: "routes", Component: Routes },
          { path: "markets", Component: Markets },
          { path: "finances", Component: Finances },
          { path: "staff", Component: Staff },
          { path: "airline", Component: Airline },
          { path: "airport/:code", Component: Airport },
          { path: "alliances", Component: Alliances },
          { path: "alliance/:id", Component: AllianceDetails },
          { path: "my-alliance", Component: MyAlliance },
          { path: "alliance-leaderboard", Component: AllianceLeaderboard },
          { path: "profile", Component: Profile },
          { path: "aircraft-explorer", Component: AircraftExplorer },
          { path: "live-world-map", Component: LiveWorldMap },
          { path: "flight-schedule-builder", Component: FlightScheduleBuilder },
          { path: "route-creator", Component: RouteCreator },
          { path: "settings", Component: Settings },
          { path: "email-templates", Component: EmailTemplates },
          { path: "logo-download", Component: LogoDownload },
          { path: "global-news", Component: GlobalNews },
        ],
      },
      {
        path: "*",
        element: <Navigate to="/landing" replace />,
      },
    ],
  },
]);