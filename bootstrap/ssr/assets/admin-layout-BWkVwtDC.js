import { Form, Head, Link, usePage } from "@inertiajs/react";
import { An as Users, B as ExternalLink, It as Megaphone, Lt as Menu, Mt as LogOut, Nn as X, Pt as Mail, T as ChevronDown, Y as FileText, _n as Star, b as ChartNoAxesCombined, bt as LayoutDashboard, dn as Settings2, et as FolderTree, h as Bot, t as ThemeToggle } from "./theme-toggle-BktovN-m.js";
import { useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/admin/admin-account-menu.tsx
function AdminAccountMenu({ admin }) {
	return /* @__PURE__ */ jsxs("details", {
		className: "relative",
		children: [/* @__PURE__ */ jsxs("summary", {
			className: "flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "grid size-8 shrink-0 place-items-center rounded-full bg-brand-secondary/15 text-sm font-bold text-brand-ink",
					children: admin.name.slice(0, 1).toUpperCase()
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx("span", {
						className: "block truncate text-sm font-semibold text-brand-strong",
						children: admin.name
					}), /* @__PURE__ */ jsx("span", {
						className: "block truncate text-xs text-slate-500",
						children: admin.email
					})]
				}),
				/* @__PURE__ */ jsx(ChevronDown, {
					"aria-hidden": "true",
					className: "ml-auto shrink-0 text-slate-400",
					size: 16
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "absolute right-0 z-20 mt-2 w-64 rounded-xl border bg-white p-2 shadow-lg",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "border-b px-3 py-2",
				children: [/* @__PURE__ */ jsx("p", {
					className: "truncate text-sm font-semibold text-brand-strong",
					children: admin.name
				}), /* @__PURE__ */ jsx("p", {
					className: "truncate text-xs text-slate-500",
					children: admin.email
				})]
			}), /* @__PURE__ */ jsx(Form, {
				action: "/admin/logout",
				method: "post",
				className: "mt-2",
				children: /* @__PURE__ */ jsxs("button", {
					type: "submit",
					className: "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: [/* @__PURE__ */ jsx(LogOut, {
						"aria-hidden": "true",
						size: 18
					}), "Log out"]
				})
			})]
		})]
	});
}
// resources/js/components/admin/admin-navigation.tsx
var adminNavigation = [
	{
		label: "Overview",
		href: "/admin",
		icon: LayoutDashboard
	},
	{
		label: "Users",
		href: "/admin/users",
		icon: Users
	},
	{
		label: "Articles",
		href: "/admin/content/articles",
		icon: FileText
	},
	{
		label: "Pages",
		href: "/admin/content/pages",
		icon: FileText
	},
	{
		label: "Categories",
		href: "/admin/content/categories",
		icon: FolderTree
	},
	{
		label: "Messages",
		href: "/admin/messages",
		icon: Mail
	},
	{
		label: "Feedback",
		href: "/admin/feedback",
		icon: Star
	},
	{
		label: "Analytics",
		href: "/admin/analytics",
		icon: ChartNoAxesCombined
	},
	{
		label: "AI visibility",
		href: "/admin/ai-visibility",
		icon: Bot
	},
	{
		label: "Ads",
		href: "/admin/ads",
		icon: Megaphone
	},
	{
		label: "Ad settings",
		href: "/admin/ads/settings",
		icon: Settings2
	}
];
function AdminNavigation({ onNavigate }) {
	const { url, props } = usePage();
	const currentPath = url.split(/[?#]/, 1)[0];
	const unreadMessages = props.unreadMessages ?? 0;
	const activeHref = adminNavigation.filter((item) => currentPath === item.href || currentPath.startsWith(`${item.href}/`)).sort((left, right) => right.href.length - left.href.length)[0]?.href;
	return /* @__PURE__ */ jsxs("nav", {
		"aria-label": "Administration",
		children: [/* @__PURE__ */ jsx("p", {
			className: "px-3 text-xs font-semibold uppercase tracking-wider text-slate-400",
			children: "Workspace"
		}), /* @__PURE__ */ jsx("ul", {
			className: "mt-2 space-y-1",
			children: adminNavigation.map((item) => {
				const Icon = item.icon;
				const isActive = item.href === activeHref;
				return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
					href: item.href,
					onClick: onNavigate,
					"aria-current": isActive ? "page" : void 0,
					className: `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${isActive ? "bg-brand-soft text-brand-ink" : "text-slate-600 hover:bg-slate-100 hover:text-brand-strong"}`,
					children: [
						/* @__PURE__ */ jsx(Icon, {
							"aria-hidden": "true",
							size: 19
						}),
						/* @__PURE__ */ jsx("span", {
							className: "min-w-0 flex-1 truncate",
							children: item.label
						}),
						item.href === "/admin/messages" && unreadMessages > 0 && /* @__PURE__ */ jsx("span", {
							className: "inline-flex min-w-5 shrink-0 items-center justify-center rounded-full bg-brand-secondary px-1.5 py-0.5 text-[10px] font-bold text-white",
							"aria-label": `${unreadMessages} unread messages`,
							children: unreadMessages > 99 ? "99+" : unreadMessages
						})
					]
				}) }, item.href);
			})
		})]
	});
}
// resources/js/layouts/admin-layout.tsx
function AdminSidebar({ admin, onNavigate }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex h-full flex-col",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "flex h-16 items-center border-b px-5",
				children: /* @__PURE__ */ jsxs(Link, {
					href: "/admin",
					onClick: onNavigate,
					className: "rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-secondary",
					children: [/* @__PURE__ */ jsx("img", {
						src: "/brand/benchly-labs-logo.png",
						alt: "Benchly Labs Admin",
						className: "h-7 w-auto dark:hidden"
					}), /* @__PURE__ */ jsx("img", {
						src: "/brand/benchly-labs-logo-light.png",
						alt: "Benchly Labs Admin",
						className: "hidden h-7 w-auto dark:block"
					})]
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex-1 overflow-y-auto px-4 py-5",
				children: /* @__PURE__ */ jsx(AdminNavigation, { onNavigate })
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "border-t p-4",
				children: [/* @__PURE__ */ jsxs(Link, {
					href: "/",
					className: "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: [/* @__PURE__ */ jsx(ExternalLink, {
						"aria-hidden": "true",
						size: 18
					}), "View public site"]
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-2 lg:hidden",
					children: /* @__PURE__ */ jsx(AdminAccountMenu, { admin })
				})]
			})
		]
	});
}
function AdminLayout({ admin, title, children }) {
	const [navigationOpen, setNavigationOpen] = useState(false);
	const menuButton = useRef(null);
	const closeButton = useRef(null);
	useEffect(() => {
		if (!navigationOpen) return;
		closeButton.current?.focus();
		const closeOnEscape = (event) => {
			if (event.key === "Escape") {
				setNavigationOpen(false);
				menuButton.current?.focus();
			}
		};
		document.addEventListener("keydown", closeOnEscape);
		return () => document.removeEventListener("keydown", closeOnEscape);
	}, [navigationOpen]);
	return /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen bg-(--background) lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]",
		children: [
			/* @__PURE__ */ jsx(Head, {
				title: `${title} · Benchly Admin`,
				children: /* @__PURE__ */ jsx("meta", {
					name: "robots",
					content: "noindex, nofollow, noarchive"
				})
			}),
			/* @__PURE__ */ jsx("aside", {
				className: "hidden border-r bg-white lg:block",
				children: /* @__PURE__ */ jsx("div", {
					className: "sticky top-0 h-screen",
					children: /* @__PURE__ */ jsx(AdminSidebar, { admin })
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsxs("header", {
					className: "sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-6 lg:px-8",
					children: [
						/* @__PURE__ */ jsx("button", {
							ref: menuButton,
							type: "button",
							onClick: () => setNavigationOpen(true),
							className: "grid size-11 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary lg:hidden",
							"aria-label": "Open administration navigation",
							"aria-expanded": navigationOpen,
							"aria-controls": "admin-mobile-navigation",
							children: /* @__PURE__ */ jsx(Menu, {
								"aria-hidden": "true",
								size: 21
							})
						}),
						/* @__PURE__ */ jsx("p", {
							className: "min-w-0 truncate text-sm font-semibold text-slate-700",
							children: title
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "ml-auto flex items-center gap-2",
							children: [/* @__PURE__ */ jsx(ThemeToggle, {}), /* @__PURE__ */ jsx("div", {
								className: "hidden w-64 lg:block",
								children: /* @__PURE__ */ jsx(AdminAccountMenu, { admin })
							})]
						})
					]
				}), /* @__PURE__ */ jsx("main", {
					className: "min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8",
					children
				})]
			}),
			navigationOpen && /* @__PURE__ */ jsxs("div", {
				className: "fixed inset-0 z-40 lg:hidden",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					className: "absolute inset-0 bg-black/40",
					onClick: () => setNavigationOpen(false),
					"aria-label": "Close administration navigation"
				}), /* @__PURE__ */ jsxs("aside", {
					id: "admin-mobile-navigation",
					role: "dialog",
					"aria-modal": "true",
					"aria-label": "Administration navigation",
					className: "relative h-full w-[min(20rem,calc(100vw-3rem))] bg-white shadow-xl",
					children: [/* @__PURE__ */ jsx("button", {
						ref: closeButton,
						type: "button",
						onClick: () => {
							setNavigationOpen(false);
							menuButton.current?.focus();
						},
						className: "absolute right-3 top-2.5 z-10 grid size-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						"aria-label": "Close administration navigation",
						children: /* @__PURE__ */ jsx(X, {
							"aria-hidden": "true",
							size: 21
						})
					}), /* @__PURE__ */ jsx(AdminSidebar, {
						admin,
						onNavigate: () => setNavigationOpen(false)
					})]
				})]
			})
		]
	});
}
export { AdminLayout as t };
