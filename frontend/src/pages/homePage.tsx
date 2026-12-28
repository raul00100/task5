import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { LogOut, X } from "lucide-react";
import UserTable, { type User } from "../components/table";
import Toolbar from "../components/toolbar";

type UsersResponse = { users: User[] };

async function fetchUsers(userToken: string): Promise<User[]> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}/api/users`, {
    headers: {
      Authorization: `Bearer ${userToken}`,
    },
  });

  if (!response.ok) {
    const body: { error?: string } = await response.json();
    throw new Error(body.error ?? `Failed to load users (${response.status})`);
  }

  const data: UsersResponse = await response.json();
  return data.users;
}

type Props = {
  userToken: string;
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
  id: string;
};

export default function HomePage({ userToken, setUserToken, id }: Props) {
  const location = useLocation();
  const [users, setUsers] = useState<User[]>();
  const [error, setError] = useState("");
  const [registrationEmailError, setRegistrationEmailError] = useState(() => {
    const state = location.state;
    return typeof state === "object" &&
      state !== null &&
      "emailError" in state &&
      typeof state.emailError === "string"
      ? state.emailError
      : "";
  });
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
      setUsers(await fetchUsers(userToken));
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  useEffect(() => {
    let cancelled = false;

    void fetchUsers(userToken)
      .then((nextUsers) => {
        if (cancelled) return;
        setUsers(nextUsers);
        setError("");
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setError(
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [userToken]);

  return (
    <main className="min-h-screen w-full min-w-0 bg-slate-50 px-4 py-6 text-slate-950 sm:px-6 sm:py-8 lg:px-8">
      <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-lg text-gray-800 font-semibold tracking-tight sm:text-3xl">
              User management tool
            </h1>
          </div>

          <button
            type="button"
            onClick={() => {
              setUserToken("");
              localStorage.removeItem("userToken");
              navigate("/login", { replace: true });
            }}
            title="Log out"
            className="inline-flex h-10 w-fit cursor-pointer items-center justify-center gap-2 self-start rounded-md border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-slate-300/50 sm:self-auto"
          >
            <LogOut size={16} />
            Log out
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p>{error}</p>
            <button
              onClick={() => setError("")}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-red-300/50"
            >
              <X size={16} />
            </button>
          </div>
        )}
        {registrationEmailError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <p>{registrationEmailError}</p>
            <button
              onClick={() => setRegistrationEmailError("")}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-red-300/50"
            >
              <X size={16} />
            </button>
          </div>
        )}
        {message && (
          <div
            role="status"
            className="flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <p>{message}</p>
            <button
              onClick={() => setMessage("")}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-emerald-300/50"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className="sticky top-3 z-10 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <Toolbar
            selected={selected}
            userToken={userToken}
            setError={setError}
            setMessage={setMessage}
            loadUsers={loadUsers}
            id={id}
            setUserToken={setUserToken}
          />
          <p className="text-sm text-slate-500">{selected.length} selected</p>
        </section>

        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="font-semibold text-slate-950">Users</h2>
              <p className="text-sm text-slate-500">
                Accounts are sorted by newest registration.
              </p>
            </div>
            <p className="text-sm text-slate-500">
              {users ? `${users.length} total` : "Loading users…"}
            </p>
          </div>
          <UserTable
            users={users}
            selected={selected}
            setSelected={setSelected}
          />
        </section>
      </div>
    </main>
  );
}
