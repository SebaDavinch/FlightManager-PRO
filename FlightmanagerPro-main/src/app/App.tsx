import { RouterProvider } from "react-router";
import { router } from "./routes.tsx";
import { Toaster } from "./components/ui/sonner";
import { useEffect } from "react";
import "./utils/adminHelper"; // Load admin helpers

// Suppress known recharts internal bug: renderGraphicChild returns [element, null, null]
// which causes "Encountered two children with the same key null" React warning.
// See: https://github.com/recharts/recharts/issues/3615
const originalConsoleError = console.error;
console.error = (...args: any[]) => {
  if (typeof args[0] === 'string' && args[0].includes('Encountered two children with the same key')) {
    return;
  }
  originalConsoleError.apply(console, args);
};

export default function App() {
  useEffect(() => {
    document.title = "Flight Manager: PRO — v0.1 Alpha";
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-right" />
    </>
  );
}