import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-4 py-10 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </main>
  );
}
