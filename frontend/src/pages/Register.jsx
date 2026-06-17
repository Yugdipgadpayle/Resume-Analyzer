import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/apiError";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate("/login");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Registration failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="surface rounded-lg p-6">
      <h1 className="text-2xl font-bold">Create Account</h1>
      <p className="mt-1 text-sm text-slate-500">Start analyzing resumes in minutes.</p>
      <div className="mt-6 space-y-4">
        <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" placeholder="Password" type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
      </div>
      <button className="btn-primary mt-5 w-full" disabled={loading}>{loading ? "Creating..." : "Register"}</button>
      <p className="mt-4 text-center text-sm text-slate-500">
        Already registered? <Link className="font-semibold text-ocean" to="/login">Login</Link>
      </p>
    </form>
  );
}
