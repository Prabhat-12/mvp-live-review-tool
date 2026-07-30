import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { AuthPageLayout } from "../../components/AuthPageLayout";

type AuthMode = "signin" | "signup";

export function LoginPage() {
  const {
    user,
    signInWithPassword,
    signUpWithPassword,
    signInWithMagicLink,
  } = useAuth();
  const location = useLocation();
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ||
    new URLSearchParams(location.search).get("redirect") ||
    "/";
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [magicEmail, setMagicEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [magicLoading, setMagicLoading] = useState(false);

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleModeChange = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setSuccess(null);
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email.trim()) {
      setError("Please enter your email.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setFormLoading(true);

    if (mode === "signin") {
      const { error: signInError } = await signInWithPassword(
        email.trim(),
        password,
      );
      if (signInError) {
        setError(signInError.message);
        setFormLoading(false);
      }
      return;
    }

    const { data, error: signUpError } = await signUpWithPassword(
      email.trim(),
      password,
    );
    setFormLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data && "session" in data && data.session) {
      return;
    }

    setSuccess(
      "Account created. Check your email to confirm your address, then sign in.",
    );
    setMode("signin");
    setPassword("");
    setConfirmPassword("");
  };

  const handleMagicLink = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!magicEmail.trim()) {
      setError("Please enter your email for the magic link.");
      return;
    }

    setMagicLoading(true);
    const { error: magicError } = await signInWithMagicLink(magicEmail.trim());
    setMagicLoading(false);

    if (magicError) {
      setError(magicError.message);
      return;
    }

    setSuccess("Check your email for a sign-in link.");
  };

  return (
    <AuthPageLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {mode === "signin" ? "Sign in" : "Create account"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {mode === "signin"
              ? "Welcome back. Sign in to continue."
              : "Get started with your email and password."}
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {success}
          </div>
        )}

        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => handleModeChange("signin")}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition ${
              mode === "signin"
                ? "bg-amber-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => handleModeChange("signup")}
            className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition ${
              mode === "signup"
                ? "bg-amber-100 text-slate-900"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "signin" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 pr-10 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          {mode === "signup" && (
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Confirm password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 pr-10 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={formLoading || magicLoading}
            className="rounded-md bg-amber-400 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {formLoading
              ? mode === "signin"
                ? "Signing in..."
                : "Creating account..."
              : mode === "signin"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-2 text-slate-400">or</span>
          </div>
        </div>

        <form onSubmit={handleMagicLink} className="flex flex-col gap-3">
          <p className="text-xs font-medium text-slate-700">Passwordless sign-in</p>
          <input
            type="email"
            autoComplete="email"
            value={magicEmail}
            onChange={(e) => setMagicEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
          />
          <button
            type="submit"
            disabled={formLoading || magicLoading}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {magicLoading ? "Sending link..." : "Send magic link"}
          </button>
        </form>
      </div>
    </AuthPageLayout>
  );
}
