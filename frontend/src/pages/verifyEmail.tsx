import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

type VerificationResponse = {
  message?: string;
  error?: string;
};

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const requestedToken = useRef<string | null>(null);

  useEffect(() => {
    if (!token || requestedToken.current === token) return;
    requestedToken.current = token;

    async function verifyEmail() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/verify`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token }),
          },
        );
        const data: VerificationResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Could not verify email");
        }

        if (requestedToken.current === token) {
          setMessage(data.message ?? "Email verified successfully");
        }
      } catch (verificationError) {
        if (requestedToken.current !== token) return;
        setError(
          verificationError instanceof Error
            ? verificationError.message
            : "Could not verify email",
        );
      }
    }

    void verifyEmail();
  }, [token]);

  return (
    <main className="w-full max-w-lg rounded-2xl border p-8 text-center">
      <h1 className="mb-4 text-2xl font-semibold">Email verification</h1>
      {!token ? (
        <p role="alert" className="text-red-600">
          This verification link is missing its token.
        </p>
      ) : error ? (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      ) : message ? (
        <p role="status" className="text-green-700">
          {message}
        </p>
      ) : (
        <p role="status">Verifying your email…</p>
      )}
      <Link to="/login" className="mt-6 inline-block underline">
        Continue to login
      </Link>
    </main>
  );
}
