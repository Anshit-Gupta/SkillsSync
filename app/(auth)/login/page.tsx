"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { z } from "zod";

const loginSchema = z.object({
	email: z.string().email("Please enter a valid email address"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

type LoginFieldErrors = Partial<Record<keyof LoginFormData, string>>;

export default function LoginPage() {
	const [formData, setFormData] = useState<LoginFormData>({
		email: "",
		password: "",
	});
	const [errors, setErrors] = useState<LoginFieldErrors>({});
	const [serverError, setServerError] = useState<string>("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isGoogleLoading, setIsGoogleLoading] = useState(false);

	const handleChange = (field: keyof LoginFormData, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		setErrors((prev) => ({ ...prev, [field]: undefined }));
		setServerError("");
	};

	const handleCredentialsLogin = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setServerError("");

		const parsed = loginSchema.safeParse(formData);
		if (!parsed.success) {
			const fieldErrors: LoginFieldErrors = {};
			const flattenedErrors = parsed.error.flatten().fieldErrors;

			if (flattenedErrors.email?.[0]) fieldErrors.email = flattenedErrors.email[0];
			if (flattenedErrors.password?.[0]) fieldErrors.password = flattenedErrors.password[0];

			setErrors(fieldErrors);
			return;
		}

		setIsSubmitting(true);
		try {
			const result = await signIn("credentials", {
				email: parsed.data.email,
				password: parsed.data.password,
				callbackUrl: "/dashboard",
				redirect: false,
			});

			if (result?.error) {
				setServerError("Invalid email or password");
				return;
			}

			window.location.href = result?.url ?? "/dashboard";
		} catch {
			setServerError("Something went wrong. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleGoogleLogin = async () => {
		setServerError("");
		setIsGoogleLoading(true);
		try {
			await signIn("google", { callbackUrl: "/dashboard" });
		} catch {
			setServerError("Google sign in failed. Please try again.");
			setIsGoogleLoading(false);
		}
	};

	return (
		<main className="min-h-screen bg-slate-100 px-4 py-10">
			<div className="mx-auto w-full max-w-md rounded-xl bg-white p-6 shadow-sm sm:p-8">
				<h1 className="text-2xl font-semibold text-slate-900">Welcome back</h1>
				<p className="mt-2 text-sm text-slate-600">Sign in to continue to SkillsSync.</p>

				<form onSubmit={handleCredentialsLogin} className="mt-6 space-y-4" noValidate>
					<div>
						<label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
							Email
						</label>
						<input
							id="email"
							type="email"
							value={formData.email}
							onChange={(e) => handleChange("email", e.target.value)}
							className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
							placeholder="you@example.com"
							autoComplete="email"
						/>
						{errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email}</p> : null}
					</div>

					<div>
						<label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
							Password
						</label>
						<input
							id="password"
							type="password"
							value={formData.password}
							onChange={(e) => handleChange("password", e.target.value)}
							className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
							placeholder="Enter your password"
							autoComplete="current-password"
						/>
						{errors.password ? (
							<p className="mt-1 text-xs text-red-600">{errors.password}</p>
						) : null}
					</div>

					{serverError ? <p className="text-sm text-red-600">{serverError}</p> : null}

					<button
						type="submit"
						disabled={isSubmitting}
						className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
					>
						{isSubmitting ? "Signing in..." : "Sign in"}
					</button>
				</form>

				<div className="my-4 flex items-center gap-3">
					<div className="h-px flex-1 bg-slate-200" />
					<span className="text-xs text-slate-500">OR</span>
					<div className="h-px flex-1 bg-slate-200" />
				</div>

				<button
					type="button"
					onClick={handleGoogleLogin}
					disabled={isGoogleLoading}
					className="w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
				>
					{isGoogleLoading ? "Redirecting..." : "Continue with Google"}
				</button>

				<p className="mt-6 text-center text-sm text-slate-600">
					Don&apos;t have an account?{" "}
					<Link href="/register" className="font-medium text-slate-900 underline">
						Create one
					</Link>
				</p>
			</div>
		</main>
	);
}
