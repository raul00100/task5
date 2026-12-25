import { Trash, UserX } from "lucide-react";
import { useNavigate } from "react-router";

type Props = {
  selected: string[];
  userToken: string;
  setError: (message: string) => void;
  loadUsers: () => void;
  id: string;
  setUserToken: React.Dispatch<React.SetStateAction<string>>;
};

export default function DeleteUsers({
  selected,
  userToken,
  setError,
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
        {
          method: "DELETE",
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
          body: JSON.stringify({ ids: selected }),
        },
      );

      if (!response.ok) {
        const body: { error?: string } = await response.json();
        throw new Error(
          body.error ?? `Failed to delete user(s) (${response.status})`,
        );
      }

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
        `${import.meta.env.VITE_API_URL}/api/users/unverified`,
        {
          method: "DELETE",
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${userToken}`,
          },
        },
      );

      if (!response.ok) {
        const body: { error?: string } = await response.json();
        throw new Error(
          body.error ??
            `Failed to delete unverified user(s) (${response.status})`,
        );
      }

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

  return (
    <div>
      <button
        onClick={handleDelete}
        title="Delete selected users"
        className="bg-red-500 p-2 rounded-md text-white cursor-pointer hover:bg-red-700 transition-all mr-5"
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
    </div>
  );
}
