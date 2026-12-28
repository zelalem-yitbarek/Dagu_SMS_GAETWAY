"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

import { isAxiosError } from "axios";
import { getErrorMessage } from "@/lib/api";

export type FormAlertState = { type: "error" | "success"; title: string; messages?: string[] } | null;

/** Turns a failed request into an alert: validation errors become a bullet list */
export function alertFromError(error: unknown): NonNullable<FormAlertState> {
  const errors = isAxiosError(error)
    ? (error.response?.data as { errors?: string[] } | undefined)?.errors
    : undefined;
  if (errors?.length) {
    return { type: "error", title: "Please fix the following:", messages: errors };
  }
  return { type: "error", title: getErrorMessage(error) };
}

const styles = {
  error:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
  success:
    "border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300",
};

/** An alert box shown above a form: what went wrong (or right), with an optional list of details */
export default function FormAlert({ alert, onClose }: { alert: FormAlertState; onClose: () => void }) {
  return (
    <AnimatePresence initial={false}>
      {alert && (
        <motion.div
          key={alert.title}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          role={alert.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm ${styles[alert.type]}`}
        >
          {alert.type === "error" ? (
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{alert.title}</p>
            {alert.messages && alert.messages.length > 0 && (
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs">
                {alert.messages.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss message"
            className="rounded p-0.5 opacity-70 transition hover:opacity-100"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
