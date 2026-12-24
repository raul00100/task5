import { Link } from "react-router";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-4xl font-bold mb-4">Welcome to the Home Page</h1>
      <p className="text-lg text-gray-600">
        This is the home page of the application.
      </p>
      <Link
        to="/login"
        onClick={() => localStorage.removeItem("userToken")}
        className="mt-10 border border-black px-3 py-1 rounded-md"
      >
        Log out
      </Link>
    </div>
  );
}
