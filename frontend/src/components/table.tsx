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
  const userIds = users?.map((user) => user.id) ?? [];
  const selectedAll =
    userIds.length > 0 && userIds.every((id) => selected.includes(id));

  const sortedUsersDefault = [...(users ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-190 text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr className="border-b border-slate-200">
            <th scope="col" className="w-12 px-4 py-3 sm:px-6">
              <input
                type="checkbox"
                checked={selectedAll}
                onChange={(event) =>
                  setSelected(event.target.checked ? [...userIds] : [])
                }
                className="h-4 w-4 cursor-pointer accent-slate-900"
              />
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">
              Name
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">
              Email
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">
              Last activity
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">
              Registered
            </th>
            <th scope="col" className="px-4 py-3 font-medium sm:px-6">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {sortedUsersDefault.map((user) => (
            <tr key={user.id} className="transition-colors hover:bg-slate-50">
              <td className="px-4 py-4 sm:px-6">
                <input
                  type="checkbox"
                  checked={selected.includes(user.id)}
                  onChange={(event) =>
                    setSelected((current) => {
                      if (event.target.checked) {
                        return current.includes(user.id)
                          ? current
                          : [...current, user.id];
                      }
                      return current.filter((id) => id !== user.id);
                    })
                  }
                  className="h-4 w-4 cursor-pointer accent-slate-900"
                />
              </td>
              <td className="px-4 py-4 font-medium text-slate-900 sm:px-6">
                {user.name}
              </td>
              <td className="px-4 py-4 text-slate-600 sm:px-6">{user.email}</td>
              <td className="px-4 py-4 text-slate-600 sm:px-6">
                {user.lastLoginAt
                  ? dateFormatter.format(new Date(user.lastLoginAt))
                  : "Never"}
              </td>
              <td className="px-4 py-4 text-slate-600 sm:px-6">
                {user.createdAt
                  ? dateFormatter.format(new Date(user.createdAt))
                  : "Never"}
              </td>
              <td className="px-4 py-4 sm:px-6">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    user.isBlocked
                      ? "text-red-700"
                      : user.status === "unverified"
                        ? "text-amber-700"
                        : "text-emerald-700"
                  }`}
                >
                  {user.isBlocked
                    ? "Blocked"
                    : user.status === "unverified"
                      ? "Not verified"
                      : "Verified"}
                </span>
              </td>
            </tr>
          ))}
          {sortedUsersDefault.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-6 py-12 text-center text-sm text-slate-500"
              >
                {users ? "No users to display." : "Loading users…"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
