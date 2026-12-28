"use client";

import { use, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import Image from "next/image";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import logo from "../../../public/Dagu_Final.png";
import { useAuth } from "@/components/AuthProvider";
import FormAlert, { alertFromError, type FormAlertState } from "@/components/FormAlert";
import { safeNextPath, type AuthUser } from "@/lib/auth";

/** Where to go after logging in: the page that sent us here (?next=), else admin or home */
function destination(user: AuthUser) {
  const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
  return next ?? (user.role === "admin" ? "/admin" : "/");
}

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  // Coming from the register page (/login?registered=1&email=...): start with the
  // email filled in and a message saying the account was created
  const query = use(searchParams);
  const justRegistered = query.registered === "1";
  const registeredEmail = typeof query.email === "string" ? query.email : "";

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: justRegistered ? registeredEmail : "", password: "" });
  const [alert, setAlert] = useState<FormAlertState>(
    justRegistered ? { type: "success", title: "Account created successfully. Please log in to continue." } : null,
  );
  const router = useRouter();
  const { status, user, login } = useAuth();

  // Already logged in (e.g. a saved session): don't show the login form again
  useEffect(() => {
    if (status === "authenticated" && user && !loading) router.replace(destination(user));
  }, [status, user, loading, router]);

  // Tidy the URL after reading it, so a reload doesn't show "Account created" again
  useEffect(() => {
    if (!justRegistered) return;
    const params = new URLSearchParams(window.location.search);
    params.delete("registered");
    params.delete("email");
    const rest = params.toString();
    window.history.replaceState(null, "", rest ? `/login?${rest}` : "/login");
  }, [justRegistered]);

  const update = (field: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setAlert(null);
    try {
      const { user: loggedIn, message } = await login(form);
      setAlert({ type: "success", title: `${message}. Welcome back, ${loggedIn.firstName}!` });
      toast.dismiss();
      toast.success(`Welcome back, ${loggedIn.firstName}!`);
      router.replace(destination(loggedIn));
    } catch (err) {
      const next = alertFromError(err);
      setAlert(next);
      toast.error(next.messages ? "Please check your details" : next.title);
      setForm((f) => ({ ...f, password: "" }));
      setLoading(false);
    }
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950 px-6 py-10">
      <ThemeToggle className="absolute right-6 top-6" />
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900">
        {/* Logo */}
        <div className="flex flex-col items-center text-center">
          <Image
            src={logo}
            alt="Dagu Logo"
            width={90}
            height={90}
            priority
            className="object-contain"
          />

          <h1 className="mt-4 text-2xl font-bold text-black dark:text-white">
            Welcome Back
          </h1>

          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Please login to continue
          </p>

        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <FormAlert alert={alert} onClose={() => setAlert(null)} />

          {/* Email */}
          <div className="relative">
            <Mail
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email Address"
              required
              value={form.email}
              onChange={update("email")}
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-black outline-none transition-all focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoFocus={justRegistered}
              autoComplete="current-password"
              placeholder="Password"
              required
              value={form.password}
              onChange={update("password")}
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-11 text-sm text-black outline-none transition-all focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 transition hover:text-green-600"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {/* Forgot Password */}
          <div className="text-right">
            <Link
              href="/forgotpassword"
              prefetch={false}
              className="text-xs text-green-600 transition hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-600 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {/* Register */}
          <div className="pt-2 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-green-600 transition hover:text-green-700"
              >
                Register
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}