import { RouterProvider } from "react-router";
import { router } from "./routes.tsx";
import { Toaster } from "./components/ui/sonner";
import { useEffect } from "react";
import "./utils/adminHelper"; // Load admin helpers

export default function App() {
  useEffect(() => {
    document.title = "Flight Manager: PRO - Manage the Aviation World";
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-right" />
    </>
  );
}