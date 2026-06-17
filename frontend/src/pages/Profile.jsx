import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="surface max-w-2xl rounded-lg p-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-sm text-slate-500">Name</p>
          <p className="font-semibold">{user?.name}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Email</p>
          <p className="font-semibold">{user?.email}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Role</p>
          <p className="font-semibold">{user?.role}</p>
        </div>
        <div>
          <p className="text-sm text-slate-500">Joined</p>
          <p className="font-semibold">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : ""}</p>
        </div>
      </div>
    </div>
  );
}
