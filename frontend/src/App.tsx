import { useEffect, useState } from "react";
import Register from "./pages/register";
import Login from "./pages/login";
import HomePage from "./pages/homePage";
import VerifyEmail from "./pages/verifyEmail";
import { BrowserRouter, Routes, Route } from "react-router";
import { Navigate } from "react-router";

type AuthStatus = "checking" | "authenticated" | "unauthenticated" | "error";

export default function App() {
  const [userToken, setUserToken] = useState(
    () => localStorage.getItem("userToken") ?? "",
  );
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [error, setError] = useState("");
  const [id, setId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      if (!userToken) {
        setStatus("unauthenticated");
        return;
      }

      setStatus("checking");
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${userToken}`,
            },
          },
        );

        if (cancelled) return;

        if (response.status === 401 || response.status === 403) {
          setStatus("unauthenticated");
          setUserToken("");
          localStorage.removeItem("userToken");
          return;
        }

        if (!response.ok) {
          throw new Error(`Session check failed (${response.status})`);
        }

        const data = await response.json();

        setId(data.user.id);
        setStatus("authenticated");
      } catch (error) {
        if (cancelled) return;
        setError(
          error instanceof Error ? error.message : "Could not verify session",
        );
        setStatus("error");
      }
    }

    void checkAuth();

    return () => {
      cancelled = true;
    };
  }, [userToken]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen w-full min-w-0 items-center justify-center">
        <Routes>
          <Route
            path="/register"
            element={<Register setUserToken={setUserToken} />}
          />
          <Route
            path="/login"
            element={<Login setUserToken={setUserToken} />}
          />
          <Route
            path="/verify"
            element={<VerifyEmail authStatus={status} />}
          />
          <Route
            path="/"
            element={
              status === "checking" ? (
                <p>Checking session...</p>
              ) : status === "authenticated" ? (
                <HomePage
                  userToken={userToken}
                  setUserToken={setUserToken}
                  id={id}
                />
              ) : status === "error" ? (
                <p>{error}</p>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
