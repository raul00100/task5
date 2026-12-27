import { Trash, UserX, LockOpen } from "lucide-react";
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

  function hadnleLogOut() {
    setUserToken("");
    localStorage.removeItem("userToken");
    navigate("/login", { replace: true });
    return;
  }

  async function handleDelete() {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/delete`,
        userRequestOptions("DELETE", userToken, selected),
      );

      await ensureResponseOk(response, "Failed to delete user(s)");

      if (selected.includes(id)) {
        hadnleLogOut();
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
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/delete/unverified`,
        userRequestOptions("DELETE", userToken),
      );

      await ensureResponseOk(response, "Failed to delete unverified user(s)");

      const data: { currentUserDeleted: boolean } = await response.json();

      if (data.currentUserDeleted) {
        hadnleLogOut();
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
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/users/block`,
        userRequestOptions("PATCH", userToken, selected),
      );

      await ensureResponseOk(response, "Failed to block the user(s)");

      if (selected.includes(id)) {
        hadnleLogOut();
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

  return (
    <div className="flex flex-row items-center gap-5">
      <button
        onClick={handleDelete}
        title="Delete selected users"
        disabled={disabledButton}
        className={`p-2 rounded-md text-white  transition-all ${disabledButton ? "cursor-not-allowed bg-red-300" : "cursor-pointer bg-red-500 hover:bg-red-700 "}`}
      >
        <Trash />
      </button>

      <button
        onClick={handleUnverified}
        title="Delete all unverified users"
        className="bg-red-500 p-2 rounded-md text-white cursor-pointer hover:bg-red-700 transition-all"
      >
        <UserX />
      </button>

      <button
        onClick={handleBlock}
        title="Block the user"
        disabled={disabledButton}
        className={`p-2 rounded-md text-white  transition-all ${disabledButton ? "cursor-not-allowed bg-red-300" : "cursor-pointer bg-red-500 hover:bg-red-700 "}`}
      >
        Block
      </button>

      <button
        onClick={handleUnblock}
        title="Unblock the user"
        disabled={disabledButton}
        className={`p-2 rounded-md text-white  transition-all ${disabledButton ? "cursor-not-allowed bg-red-300" : "cursor-pointer bg-red-500 hover:bg-red-700 "}`}
      >
        <LockOpen />
      </button>
    </div>
  );
}
