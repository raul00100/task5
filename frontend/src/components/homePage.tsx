import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import DeleteUsers from "./deleteUsers";

type User = {
  id: string;
  name: string;
  email: string;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
};

type UsersResponse = { users: User[] };

type Props = {
  userToken: string;
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
  id: string;
};

export default function HomePage({ userToken, setUserToken, id }: Props) {
  const [users, setUsers] = useState<User[]>();
  const [error, setError] = useState("");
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

  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}

      <DeleteUsers
        selected={selected}
        userToken={userToken}
        setError={setError}
        loadUsers={loadUsers}
        id={id}
        setUserToken={setUserToken}
      />

      <table>
        <thead>
          <tr>
            <th scope="col">Select</th>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Last activity</th>
            <th scope="col">Registered</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {users?.map((user) => (
            <tr key={user.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selected.includes(user.id)}
                  onChange={(event) => {
                    setSelected((current) =>
                      event.target.checked
                        ? [...current, user.id]
                        : current.filter((id) => id !== user.id),
                    );
                  }}
                />
              </td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>
                {user.lastLoginAt
                  ? dateFormatter.format(new Date(user.lastLoginAt))
                  : "Never"}
              </td>
              <td>
                {user.createdAt
                  ? dateFormatter.format(new Date(user.createdAt))
                  : "Never"}
              </td>
              <td>{user.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={() => {
          setUserToken("");
          localStorage.removeItem("userToken");
          navigate("/login");
        }}
        className="border border-black rounded px-3 py-1 cursor-pointer mt-20"
      >
        Log out
      </button>
    </div>
  );
}
