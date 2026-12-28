"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AtSign, User, Mail, Phone, Lock, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/components/AuthProvider";
import FormAlert, { alertFromError, type FormAlertState } from "@/components/FormAlert";
import type { RegisterInput } from "@/lib/auth";
import DaguLogo from "../../../public/Dagu_Final.png";

const inputClass =
  "w-full text-sm rounded-lg border border-gray-300 bg-white py-3 pl-12 text-black outline-none transition-all focus:border-green-500 focus:ring-2 focus:ring-green-500/20 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400";

const emptyForm: RegisterInput = {
  firstName: "",
  lastName: "",
  userName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

/** Same password rules as the backend, checked before sending so mistakes show instantly */
function passwordProblems(form: RegisterInput) {
  const problems: string[] = [];
  if (form.password.length < 8) problems.push("Password must be at least 8 characters");
  if (!/[A-Za-z]/.test(form.password)) problems.push("Password must contain at least one letter");
  if (!/\d/.test(form.password)) problems.push("Password must contain at least one number");
  if (form.password !== form.confirmPassword) problems.push("Passwords do not match");
  return problems;
}

function Field({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">{icon}</span>
      {children}
    </div>
  );
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [form, setForm] = useState<RegisterInput>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<FormAlertState>(null);
  const router = useRouter();
  const { status, register } = useAuth();

  // Already logged in: no need to register
  useEffect(() => {
    if (status === "authenticated" && !loading) router.replace("/");
  }, [status, loading, router]);

  const update = (field: keyof RegisterInput) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const problems = passwordProblems(form);
    if (problems.length) {
      setAlert({ type: "error", title: "Please fix the following:", messages: problems });
      toast.error("Please check your password");
      return;
    }

    setLoading(true);
    setAlert(null);
    try {
      const { user } = await register(form);
      setAlert({ type: "success", title: `Account created, ${user.firstName}! Taking you to login...` });
      toast.dismiss();
      toast.success("Account created. Please log in.");
      // The login page reads these to show a success message and fill in the email
      router.push(`/login?registered=1&email=${encodeURIComponent(user.email)}`);
    } catch (err) {
      const next = alertFromError(err);
      setAlert(next);
      toast.error(next.messages ? "Please check your details" : next.title);
      setForm((f) => ({ ...f, password: "", confirmPassword: "" }));
      setLoading(false);
    }
  }

  return (
    <section className="relative min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors duration-300 flex items-center justify-center px-6 py-10">
      <ThemeToggle className="absolute right-6 top-6" />
      <motion.div
        initial={{ opacity: 0, y: 35 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-gray-900"
      >
        {/* Logo */}
        <div className="text-center">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center"
          >
            <Image src={DaguLogo} alt="Dagu Logo" width={100} height={100} priority className="object-contain" />
          </motion.h2>

          <h1 className="mt-5 text-xl font-medium text-black dark:text-white">Create your account</h1>

          <p className="mt-3 text-sm font-light text-gray-600 dark:text-gray-300">Start sending SMS in minutes</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <FormAlert alert={alert} onClose={() => setAlert(null)} />

          {/* First and last name */}
          <div className="grid grid-cols-2 gap-3">
            <Field icon={<User size={20} />}>
              <input
                type="text"
                name="firstName"
                autoComplete="given-name"
                required
                minLength={2}
                maxLength={50}
                placeholder="First Name"
                value={form.firstName}
                onChange={update("firstName")}
                disabled={loading}
                className={`${inputClass} pr-4`}
              />
            </Field>
            <Field icon={<User size={20} />}>
              <input
                type="text"
                name="lastName"
                autoComplete="family-name"
                required
                minLength={2}
                maxLength={50}
                placeholder="Last Name"
                value={form.lastName}
                onChange={update("lastName")}
                disabled={loading}
                className={`${inputClass} pr-4`}
              />
            </Field>
          </div>

          {/* User name */}
          <Field icon={<AtSign size={20} />}>
            <input
              type="text"
              name="userName"
              autoComplete="username"
              required
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9._]+"
              title="Letters, numbers, dots and underscores only"
              placeholder="User Name"
              value={form.userName}
              onChange={update("userName")}
              disabled={loading}
              className={`${inputClass} pr-4`}
            />
          </Field>

          {/* Email */}
          <Field icon={<Mail size={20} />}>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={update("email")}
              disabled={loading}
              className={`${inputClass} pr-4`}
            />
          </Field>

          {/* Phone */}
          <Field icon={<Phone size={20} />}>
            <input
              type="tel"
              name="phoneNumber"
              autoComplete="tel"
              required
              pattern="(\+251|0)[79][0-9]{8}"
              title="An Ethiopian number, e.g. 0911223344 or +251911223344"
              placeholder="Phone Number (e.g. 0911223344)"
              value={form.phoneNumber}
              onChange={update("phoneNumber")}
              disabled={loading}
              className={`${inputClass} pr-4`}
            />
          </Field>

          {/* Password */}
          <div className="relative">
            <Lock size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder="Password"
              value={form.password}
              onChange={update("password")}
              disabled={loading}
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <p className="-mt-3 text-xs text-gray-500 dark:text-gray-400">
            At least 8 characters, with a letter and a number.
          </p>

          {/* Confirm Password */}
          <div className="relative">
            <Lock size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              autoComplete="new-password"
              required
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              disabled={loading}
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-600"
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* Button */}
          <motion.button
            whileHover={loading ? undefined : { scale: 1.02 }}
            whileTap={loading ? undefined : { scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-600 py-3 font-semibold text-white shadow-md transition-all hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? "Creating account..." : "Register"}
          </motion.button>
        </form>

        {/* Login */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 dark:text-gray-400  text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-green-600 hover:text-green-700">
              Login
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  );
}
