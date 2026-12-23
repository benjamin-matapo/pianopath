"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { AuthLayout } from "@/components/auth/auth-layout";
import { getAuthErrorMessage } from "@/utils/auth-errors";
import { useUser } from "@/hooks/useUser";

const formVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function RegisterForm() {
  const router = useRouter();
  const { signUp, signInGoogle } = useUser();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await signUp(email, password, displayName);
      router.push("/app/dashboard");
      router.refresh();
    } catch (signUpError) {
      setError(getAuthErrorMessage(signUpError));
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Start playing"
      subtitle="Create your PianoPath account"
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center font-medium text-amber-400/90 transition-colors hover:text-amber-300"
          >
            Sign in
          </Link>
          <span className="mt-2 block">
            <Link
              href="/app/dashboard"
              className="inline-flex min-h-11 items-center font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Continue as guest
            </Link>
          </span>
        </>
      }
    >
      <motion.form
        variants={formVariants}
        initial="hidden"
        animate="visible"
        onSubmit={handleRegister}
        className="space-y-5"
      >
        {error && (
          <motion.div
            variants={itemVariants}
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </motion.div>
        )}

        <motion.div variants={itemVariants} className="space-y-2">
          <label
            htmlFor="displayName"
            className="block text-sm font-medium text-zinc-300"
          >
            Display name
          </label>
          <input
            id="displayName"
            type="text"
            autoComplete="name"
            required
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            disabled={loading}
            placeholder="Your name"
            className="min-h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50"
          />
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading}
            placeholder="you@example.com"
            className="min-h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50"
          />
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-2">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-zinc-300"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
            placeholder="At least 6 characters"
            className="min-h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50"
          />
        </motion.div>

        <motion.button
          variants={itemVariants}
          type="submit"
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-900/30 transition hover:from-amber-400 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </motion.button>
        <motion.button
          variants={itemVariants}
          type="button"
          onClick={async () => {
            setError(null);
            setLoading(true);
            try {
              await signInGoogle();
              router.push("/app/dashboard");
              router.refresh();
            } catch (googleError) {
              setError(getAuthErrorMessage(googleError));
              setLoading(false);
            }
          }}
          disabled={loading}
          className="flex min-h-11 w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-zinc-200 transition hover:border-white/20 disabled:opacity-60"
        >
          Continue with Google
        </motion.button>
      </motion.form>
    </AuthLayout>
  );
}
