import { useState } from "react";
import { useNavigate } from "react-router";
import { Link } from "react-router";

type Props = {
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
};

const inputStyle = "border border-black mt-1 mb-3 rounded-md px-2 py-1";

export default function Login({ setUserToken }: Props) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSignUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const api = import.meta.env.VITE_API_URL;

    try {
      if (!api) {
        throw new Error("API URL is not configured");
      }

      if (!formData.email || !formData.password) {
        throw new Error("All input field are required");
      }

      const response = await fetch(`${api}/api/auth/login`, {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      if (!response.ok) {
        const body: { error?: string } = await response.json();
        throw new Error(body.error ?? "Failed to log in");
      }

      const data: { token: string } = await response.json();

      setUserToken(data.token);
      localStorage.setItem("userToken", data.token);
      navigate("/");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  return (
    <form
      className="flex flex-col border-2 border-black rounded-2xl w-150 h-110 p-10"
      onSubmit={handleSignUp}
    >
      <h1 className="text-xl font-medium mb-7 text-center ">Welcome back</h1>

      <label htmlFor="email">Email</label>
      <input
        type="email"
        name="email"
        id="email"
        placeholder="username@gmail.com"
        value={formData.email}
        onChange={handleChange}
        className={`${inputStyle}`}
        required
      />

      <label htmlFor="password">Password</label>
      <input
        type="password"
        name="password"
        id="password"
        placeholder="********"
        value={formData.password}
        onChange={handleChange}
        className={`${inputStyle}`}
        required
      />

      <button
        type="submit"
        className="border border-black rounded-md py-1.5 mt-3 cursor-pointer hover:bg-black hover:text-white transition-all"
      >
        Log in
      </button>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      <Link
        to="/register"
        className="text-center underline hover:font-medium mt-auto"
      >
        Dont have an account? Create one!{" "}
      </Link>
    </form>
  );
}
