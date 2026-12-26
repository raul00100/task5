import { useState } from "react";
import { useNavigate } from "react-router";
import { Link } from "react-router";

type Props = {
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
};

const inputStyle = "border border-black mt-1 mb-3 rounded-md px-2 py-1";

export default function Register({ setUserToken }: Props) {
  const [formData, setFormData] = useState({
    name: "",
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

      const data: { token: string } = await response.json();

      setUserToken(data.token);
      localStorage.setItem("userToken", data.token);
      navigate("/", {
        state: {
          notice: "Account created. A verification email is being sent.",
        },
      });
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
      <h1 className="text-xl font-medium mb-7 text-center ">
        Create an account
      </h1>

      <label htmlFor="name">Name</label>
      <input
        type="text"
        name="name"
        id="name"
        placeholder="Alex"
        value={formData.name}
        onChange={handleChange}
        className={`${inputStyle}`}
        required
      />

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
        Register
      </button>

      {error && <p className="text-red-500 mt-2">{error}</p>}

      <Link
        to="/login"
        className="text-center underline hover:font-medium mt-8"
      >
        Aready have an account? Log in!
      </Link>
    </form>
  );
}
