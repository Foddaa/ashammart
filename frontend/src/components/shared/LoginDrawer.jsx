import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "@/context/AuthContext";

export default function LoginDrawer() {
  const { login } = useContext(UserContext);
  const [isOpen, setIsOpen] = useState(false);
  const [onSuccess, setOnSuccess] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const open = (event) => {
      setOnSuccess(() => event.detail?.onSuccess);
      setError("");
      setIsOpen(true);
    };
    window.addEventListener("open-login-drawer", open);
    return () => window.removeEventListener("open-login-drawer", open);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event) => event.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      setIsOpen(false);
      await onSuccess?.();
    } catch (err) {
      setError(err.response?.status === 401 ? "Invalid email or password" : err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center" role="presentation">
      <button className="absolute inset-0 bg-black/50" aria-label="Close sign in" onClick={() => setIsOpen(false)} />
      <aside className="drawer-slide-up relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="login-drawer-title" dir="ltr">
        <div className="mb-8 flex items-center justify-between border-b border-neutral-200 pb-4">
          <h2 id="login-drawer-title" className="text-xl font-light tracking-wide text-neutral-900">Sign in to save favorites</h2>
          <button onClick={() => setIsOpen(false)} className="p-2 text-neutral-500 hover:text-neutral-900" aria-label="Close sign in">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <label className="flex flex-col gap-1 text-sm text-neutral-700">Email<input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="border border-neutral-300 px-3 py-3 outline-none focus:border-neutral-700" /></label>
          <label className="flex flex-col gap-1 text-sm text-neutral-700">Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="border border-neutral-300 px-3 py-3 outline-none focus:border-neutral-700" /></label>
          <button disabled={loading} className="mt-2 bg-neutral-900 px-4 py-3 text-sm text-white transition-colors hover:bg-neutral-700 disabled:opacity-60">{loading ? "Signing in…" : "Sign in"}</button>
        </form>
        <p className="mt-6 text-sm text-neutral-600">New here? <Link to="/register" onClick={() => setIsOpen(false)} className="underline underline-offset-4">Create an account</Link></p>
      </aside>
    </div>
  );
}
