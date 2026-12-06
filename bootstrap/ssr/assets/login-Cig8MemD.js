import { Form, Head, Link } from "@inertiajs/react";
import { H as EyeOff, V as Eye, t as ThemeToggle } from "./theme-toggle-BktovN-m.js";
import { useState } from "react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { t as Input } from "./input-caXVQQwz.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/pages/admin/login.tsx
function AdminLogin() {
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	return /* @__PURE__ */ jsxs("div", {
		className: "grid min-h-screen place-items-center bg-slate-50 px-4 py-10",
		children: [
			/* @__PURE__ */ jsx(Head, {
				title: "Admin login · Benchly Labs",
				children: /* @__PURE__ */ jsx("meta", {
					name: "robots",
					content: "noindex, nofollow, noarchive"
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "fixed right-4 top-4",
				children: /* @__PURE__ */ jsx(ThemeToggle, {})
			}),
			/* @__PURE__ */ jsxs("main", {
				className: "w-full max-w-md",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "rounded-2xl border bg-white p-6 shadow-sm sm:p-8",
					children: [
						/* @__PURE__ */ jsx("img", {
							src: "/brand/benchly-labs-logo.png",
							alt: "Benchly Labs",
							className: "h-8 w-auto dark:hidden"
						}),
						/* @__PURE__ */ jsx("img", {
							src: "/brand/benchly-labs-logo-light.png",
							alt: "Benchly Labs",
							className: "hidden h-8 w-auto dark:block"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-5 text-sm font-semibold text-brand-ink",
							children: "Benchly Labs administration"
						}),
						/* @__PURE__ */ jsx("h1", {
							className: "mt-2 text-3xl font-bold tracking-tight text-brand-heading",
							children: "Sign in"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm leading-6 text-slate-600",
							children: "Use an administrator account to access the operational workspace."
						}),
						/* @__PURE__ */ jsx(Form, {
							action: "/admin/login",
							method: "post",
							className: "mt-7",
							children: ({ errors, processing }) => /* @__PURE__ */ jsxs("div", {
								className: "grid gap-5",
								children: [
									/* @__PURE__ */ jsx(Field, {
										label: "Email address",
										htmlFor: "admin-email",
										error: errors.email,
										children: /* @__PURE__ */ jsx(Input, {
											id: "admin-email",
											name: "email",
											type: "email",
											autoComplete: "email",
											required: true,
											autoFocus: true,
											placeholder: "admin@example.com",
											"aria-invalid": errors.email ? true : void 0
										})
									}),
									/* @__PURE__ */ jsx(Field, {
										label: "Password",
										htmlFor: "admin-password",
										error: errors.password,
										children: /* @__PURE__ */ jsxs("div", {
											className: "relative",
											children: [/* @__PURE__ */ jsx(Input, {
												id: "admin-password",
												name: "password",
												type: isPasswordVisible ? "text" : "password",
												autoComplete: "current-password",
												required: true,
												className: "pr-12",
												"aria-invalid": errors.password ? true : void 0
											}), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => setIsPasswordVisible((isVisible) => !isVisible),
												"aria-label": isPasswordVisible ? "Hide password" : "Show password",
												"aria-pressed": isPasswordVisible,
												className: "absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-lg text-slate-500 transition hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary",
												children: isPasswordVisible ? /* @__PURE__ */ jsx(EyeOff, {
													"aria-hidden": "true",
													size: 20
												}) : /* @__PURE__ */ jsx(Eye, {
													"aria-hidden": "true",
													size: 20
												})
											})]
										})
									}),
									/* @__PURE__ */ jsx(Button, {
										type: "submit",
										disabled: processing,
										className: "w-full",
										children: processing ? "Signing in…" : "Sign in"
									})
								]
							})
						})
					]
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-5 text-center text-sm text-slate-600",
					children: /* @__PURE__ */ jsx(Link, {
						href: "/",
						className: "font-semibold text-brand-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: "Return to Benchly Labs"
					})
				})]
			})
		]
	});
}
export { AdminLogin as default };
