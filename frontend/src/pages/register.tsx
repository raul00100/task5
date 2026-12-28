import { useState } from "react";
import { useNavigate } from "react-router";
import { Link } from "react-router";

type Props = {
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
};

const inputStyle =
  "h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm outline-none transition-colors placeholder:text-slate-400 focus-visible:border-slate-400 focus-visible:ring-[3px] focus-visible:ring-slate-300/50";

export default function Register({ setUserToken }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const navigate = useNavigate();

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSignUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsCreatingAccount(true);

    try {
      if (!formData.name || !formData.email || !formData.password) {
        throw new Error("All input field are required");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: { "Content-type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
          }),
        },
      );

      if (!response.ok) {
        const body: { error?: string } = await response.json();
        throw new Error(body.error ?? "Failed to sign up");
      }

      const data: { token: string; emailError?: string } =
        await response.json();

      setUserToken(data.token);
      localStorage.setItem("userToken", data.token);
      navigate("/", {
        state: data.emailError
          ? {
              emailError: `Account created, but the verification email could not be sent: ${data.emailError}`,
            }
          : { notice: "Account created. Verification email sent." },
      });
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    } finally {
      setIsCreatingAccount(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-50 px-4 py-10">
      <form
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        onSubmit={handleSignUp}
      >
        <header className="mb-6 space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Create an account
          </h1>
          <p className="text-sm text-slate-500">
            Enter your details to get started.
          </p>
        </header>

        <div className="space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="name"
              className="text-sm font-medium text-slate-900"
            >
              Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              placeholder="Alex"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              className={inputStyle}
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-900"
            >
              Email
            </label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder="name@example.com"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              className={inputStyle}
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-medium text-slate-900"
            >
              Password
            </label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder="Password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              className={inputStyle}
              required
            />
          </div>

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isCreatingAccount}
            className="h-10 w-full cursor-pointer rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-slate-400/50"
          >
            {isCreatingAccount ? "Creating account..." : "Create account"}
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-slate-900 underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
