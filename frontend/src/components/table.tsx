import type { Dispatch, SetStateAction } from "react";

export type User = {
  id: string;
  name: string;
  email: string;
  status: string;
  isBlocked: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

type Props = {
  users: User[] | undefined;
  selected: string[];
  setSelected: Dispatch<SetStateAction<string[]>>;
};

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

export default function UserTable({ users, selected, setSelected }: Props) {
  return (
    <div className="w-full max-w-6xl overflow-x-auto">
      <table className="w-full min-w-max text-left [&_th]:px-3 [&_th]:py-2 [&_td]:px-3 [&_td]:py-2">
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
              <td>
                {user.isBlocked
                  ? "Blocked"
                  : user.status === "unverified"
                    ? "Not verified"
                    : "Verified"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
