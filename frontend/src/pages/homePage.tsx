import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import UserTable, { type User } from "../components/table";
import DeleteUsers from "../components/toolbar";

type UsersResponse = { users: User[] };

type Props = {
  userToken: string;
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
  id: string;
};

export default function HomePage({ userToken, setUserToken, id }: Props) {
  const location = useLocation();
  const [users, setUsers] = useState<User[]>();
  const [error, setError] = useState("");
  const [message, setMessage] = useState(() => {
    const state = location.state;
    return typeof state === "object" &&
      state !== null &&
      "notice" in state &&
      typeof state.notice === "string"
      ? state.notice
      : "";
  });
  const [selected, setSelected] = useState<string[]>([]);
  const navigate = useNavigate();

  async function loadUsers() {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users`,
        {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        },
      );

      if (!response.ok) {
        const body: { error?: string } = await response.json();
        throw new Error(
          body.error ?? `Failed to load users (${response.status})`,
        );
      }
      const data: UsersResponse = await response.json();
      setUsers(data.users);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  useEffect(() => {
    void loadUsers();
  }, [userToken]);

  return (
    <div className="flex flex-col items-center justify-center h-screen overflow-auto">
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="text-green-700">
          {message}
        </p>
      )}

      <DeleteUsers
        selected={selected}
        userToken={userToken}
        setError={setError}
        setMessage={setMessage}
        loadUsers={loadUsers}
        id={id}
        setUserToken={setUserToken}
      />

      <UserTable users={users} selected={selected} setSelected={setSelected} />

      <button
        onClick={() => {
          setUserToken("");
          localStorage.removeItem("userToken");
          navigate("/login");
        }}
        className="border border-black rounded px-3 py-1 cursor-pointer mt-10"
      >
        Log out
      </button>
    </div>
  );
}
