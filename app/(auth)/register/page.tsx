"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signupSchema } from "@/lib/schema/Signup";

type RegisterFormData = {
	name: string;
	email: string;
	password: string;
};

type RegisterFieldErrors = Partial<Record<keyof RegisterFormData, string>>;

export default function RegisterPage() {
	const router = useRouter();
	const [formData, setFormData] = useState<RegisterFormData>({
		name: "",
		email: "",
		password: "",
	});
	const [errors, setErrors] = useState<RegisterFieldErrors>({});
	const [serverError, setServerError] = useState<string>("");
	const [successMessage, setSuccessMessage] = useState<string>("");
	const [isSubmitting, setIsSubmitting] = useState(false);

	const handleChange = (field: keyof RegisterFormData, value: string) => {
		setFormData((prev) => ({ ...prev, [field]: value }));
		setErrors((prev) => ({ ...prev, [field]: undefined }));
		setServerError("");
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setServerError("");
		setSuccessMessage("");

		const parsed = signupSchema.safeParse(formData);
		if (!parsed.success) {
			const fieldErrors: RegisterFieldErrors = {};
			const flattenedErrors = parsed.error.flatten().fieldErrors;

			if (flattenedErrors.name?.[0]) fieldErrors.name = flattenedErrors.name[0];
			if (flattenedErrors.email?.[0]) fieldErrors.email = flattenedErrors.email[0];
			if (flattenedErrors.password?.[0]) fieldErrors.password = flattenedErrors.password[0];

			setErrors(fieldErrors);
			return;
		}

		setIsSubmitting(true);
		try {
			const response = await fetch("/api/register", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(parsed.data),
			});

			const data = (await response.json()) as { error?: string; success?: string };

			if (!response.ok) {
				setServerError(data.error ?? "Registration failed. Please try again.");
				return;
			}

			setSuccessMessage(data.success ?? "Account created successfully. Redirecting to login...");
			setFormData({ name: "", email: "", password: "" });

			setTimeout(() => {
				router.push("/login");
			}, 800);
		} catch {
			setServerError("Something went wrong. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<main className="min-h-screen bg-slate-100 px-4 py-10">
			<div className="mx-auto w-full max-w-md rounded-xl bg-white p-6 shadow-sm sm:p-8">
				<h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
				<p className="mt-2 text-sm text-slate-600">Start using SkillsSync in a minute.</p>

				<form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
					<div>
						<label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
							Name
						</label>
						<input
							id="name"
							type="text"
							value={formData.name}
							onChange={(e) => handleChange("name", e.target.value)}
							className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
							placeholder="Your full name"
							autoComplete="name"
						/>
						{errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name}</p> : null}
					</div>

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
							placeholder="Create a password"
							autoComplete="new-password"
						/>
						{errors.password ? (
							<p className="mt-1 text-xs text-red-600">{errors.password}</p>
						) : null}
					</div>

					{serverError ? <p className="text-sm text-red-600">{serverError}</p> : null}
					{successMessage ? <p className="text-sm text-green-600">{successMessage}</p> : null}

					<button
						type="submit"
						disabled={isSubmitting}
						className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
					>
						{isSubmitting ? "Creating account..." : "Create account"}
					</button>
				</form>

				<p className="mt-6 text-center text-sm text-slate-600">
					Already have an account?{" "}
					<Link href="/login" className="font-medium text-slate-900 underline">
						Sign in
					</Link>
				</p>
			</div>
		</main>
	);
}
