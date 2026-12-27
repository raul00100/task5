import { LockOpen, Trash2, UserX } from "lucide-react";
import { useNavigate } from "react-router";

type Props = {
  selected: string[];
  userToken: string;
  setError: (message: string) => void;
  setMessage: (message: string) => void;
  loadUsers: () => void;
  id: string;
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
};

function userRequestOptions(
  method: "DELETE" | "PATCH",
  userToken: string,
  selected?: string[],
): RequestInit {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${userToken}`,
    },
    ...(selected ? { body: JSON.stringify({ ids: selected }) } : {}),
  };
}

async function ensureResponseOk(
  response: Response,
  fallbackMessage: string,
): Promise<void> {
  if (response.ok) return;

  const body: { error?: string } = await response.json();
  throw new Error(body.error ?? `${fallbackMessage} (${response.status})`);
}

export default function ToolBar({
  selected,
  userToken,
  setError,
  setMessage,
  loadUsers,
  id,
  setUserToken,
}: Props) {
  const navigate = useNavigate();

  function handleLogOut() {
    setUserToken("");
    localStorage.removeItem("userToken");
    navigate("/login", { replace: true });
  }

  async function handleDelete() {
    try {
      setError("");
      setMessage("");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/delete`,
        userRequestOptions("DELETE", userToken, selected),
      );

      await ensureResponseOk(response, "Failed to delete user(s)");

      const data: { message: string } = await response.json();

      if (selected.includes(id)) {
        handleLogOut();
      } else {
        setMessage(data.message);
      }

      loadUsers();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  async function handleUnverified() {
    try {
      setError("");
      setMessage("");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/delete/unverified`,
        userRequestOptions("DELETE", userToken),
      );

      await ensureResponseOk(response, "Failed to delete unverified user(s)");

      const data: { currentUserDeleted: boolean; message: string } =
        await response.json();

      if (data.currentUserDeleted) {
        handleLogOut();
      } else {
        setMessage(data.message);
      }

      loadUsers();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  async function handleBlock() {
    try {
      setError("");
      setMessage("");
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/block`,
        userRequestOptions("PATCH", userToken, selected),
      );

      await ensureResponseOk(response, "Failed to block the user(s)");

      const data: { message: string } = await response.json();

      if (selected.includes(id)) {
        handleLogOut();
      } else {
        setMessage(data.message);
      }

      loadUsers();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  async function handleUnblock() {
    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/unblock`,
        userRequestOptions("PATCH", userToken, selected),
      );

      await ensureResponseOk(response, "Failed to unblock the user(s)");

      const data: { message: string } = await response.json();
      setMessage(data.message);
      loadUsers();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
    }
  }

  const disabledButton = selected.length === 0;
  const baseButtonClass =
    "inline-flex h-11 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-slate-300/50 disabled:cursor-not-allowed disabled:opacity-50";
  const iconButtonClass =
    "inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-slate-300/50 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={() => void handleDelete()}
        title="Delete selected users"
        disabled={disabledButton}
        className={`${iconButtonClass} border-red-200 bg-white text-red-600 hover:bg-red-50`}
      >
        <Trash2 size={16} />
      </button>

      <button
        type="button"
        onClick={() => void handleUnverified()}
        title="Delete all unverified users"
        className={`${iconButtonClass} border-red-200 bg-white text-red-600 hover:bg-red-50`}
      >
        <UserX size={16} />
      </button>

      <button
        type="button"
        onClick={() => void handleBlock()}
        title="Block the user"
        disabled={disabledButton}
        className={`${baseButtonClass} border-slate-200 hover:border-red-200 bg-white text-slate-700 hover:text-red-600 ml-5`}
      >
        Block
      </button>

      <button
        type="button"
        onClick={() => void handleUnblock()}
        title="Unblock the user"
        disabled={disabledButton}
        className={`${iconButtonClass} border-slate-200 bg-white text-slate-700 hover:bg-slate-100`}
      >
        <LockOpen size={16} />
      </button>
    </div>
  );
}
