import { useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router";

type VerificationResponse = {
  message?: string;
  error?: string;
};

type Props = {
  authStatus: "checking" | "authenticated" | "unauthenticated" | "error";
};

type VerificationState = "verifying" | "verified" | "error";

export default function VerifyEmail({ authStatus }: Props) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [verificationResult, setVerificationResult] = useState<{
    token: string;
    state: Exclude<VerificationState, "verifying">;
    error?: string;
  } | null>(null);
  const requestedToken = useRef<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || requestedToken.current === token) return;
    const verificationToken = token;
    requestedToken.current = verificationToken;

    async function verifyEmail() {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/auth/verify`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: verificationToken }),
          },
        );
        const data: VerificationResponse = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Could not verify email");
        }

        if (requestedToken.current === verificationToken) {
          setVerificationResult({
            token: verificationToken,
            state: "verified",
          });
        }
      } catch (verificationError) {
        if (requestedToken.current !== verificationToken) return;
        setVerificationResult({
          token: verificationToken,
          state: "error",
          error:
            verificationError instanceof Error
              ? verificationError.message
              : "Could not verify email",
        });
      }
    }

    void verifyEmail();
  }, [token]);

  const verificationState: VerificationState = !token
    ? "error"
    : verificationResult?.token === token
      ? verificationResult.state
      : "verifying";
  const error = !token
    ? "This verification link is missing its token."
    : verificationResult?.token === token
      ? (verificationResult.error ?? "")
      : "";

  useEffect(() => {
    if (verificationState === "verified" && authStatus === "authenticated") {
      const redirectTimer = window.setTimeout(() => {
        navigate("/", {
          replace: true,
          state: { notice: "Email verified successfully." },
        });
      }, 1500);

      return () => window.clearTimeout(redirectTimer);
    }
  }, [authStatus, navigate, verificationState]);

  const isAuthenticated = authStatus === "authenticated";
  const showSignInLink =
    !isAuthenticated &&
    (verificationState === "verified" || verificationState === "error");

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-10 text-slate-950">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <div
          className={`mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full ${
            verificationState === "error"
              ? "bg-red-50 text-red-600"
              : verificationState === "verified"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
          }`}
        >
          {verificationState === "error" ? (
            <CircleAlert size={22} />
          ) : verificationState === "verified" ? (
            <CircleCheck size={22} />
          ) : (
            <LoaderCircle size={22} />
          )}
        </div>

        <p className="mb-2 text-sm font-medium text-slate-500">
          EMAIL VERIFICATION
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {verificationState === "error"
            ? "Verification failed"
            : verificationState === "verified"
              ? "Email verified"
              : "Verifying your email"}
        </h1>

        {verificationState === "error" ? (
          <p
            role="alert"
            className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        ) : verificationState === "verified" ? (
          <p role="status" className="mt-3 text-sm text-slate-600">
            {isAuthenticated
              ? "Taking you to your account…"
              : authStatus === "checking"
                ? "Your email is verified. Checking your session…"
                : "Your email is verified. Sign in to continue to your account."}
          </p>
        ) : (
          <p role="status" className="mt-3 text-sm text-slate-600">
            Please wait while we confirm your email address.
          </p>
        )}

        {showSignInLink && (
          <Link
            to="/login"
            className="mt-6 inline-flex h-10 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-slate-400/50"
          >
            Sign in
          </Link>
        )}
      </section>
    </main>
  );
}
