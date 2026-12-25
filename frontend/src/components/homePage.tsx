import { useEffect, useState } from "react";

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
};

export default function HomePage({ userToken }: Props) {
  const [users, setUsers] = useState<User[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUsers() {
      const api = import.meta.env.VITE_API_URL;

      try {
        if (!api) throw new Error("API URL is not configured");

        const response = await fetch(`${api}/api/users`, {
          headers: {
            Authorization: `Bearer ${userToken}`,
          },
        });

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
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        );
      }
    }

    void loadUsers();
  }, [userToken]);

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}

      <table>
        <thead>
          <tr>
            <th scope="col">Select</th>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Last activity</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {users?.map((user) => (
            <tr key={user.id}>
              <td>
                <input type="checkbox" aria-label={`Select ${user.name}`} />
              </td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.lastLoginAt ?? "Never"}</td>
              <td>{user.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
