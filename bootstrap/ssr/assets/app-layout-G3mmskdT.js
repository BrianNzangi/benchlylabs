import { Link, usePage } from "@inertiajs/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { $ as Fingerprint, Dt as ListX, Et as ListOrdered, F as Columns2, G as FileOutput, In as cn, Lt as Menu, M as Clock3, Mn as Wrench, Nn as X, Q as Files, R as Crop, Rt as Minimize2, T as ChevronDown, W as FileImage, X as FileType2, Z as FileX2, Zt as QrCode, _n as Star, _t as KeyRound, an as Scaling, c as ArrowRight, cn as Search, f as Binary, ft as ImageDown, g as Braces, gn as Stamp, ht as Images, jn as WholeWord, jt as LockOpen, on as ScanText, pn as ShieldCheck, q as FilePlus2, rn as RotateCw, sn as Scissors, t as ThemeToggle, tn as Repeat2, u as BadgeCheck, y as CaseUpper } from "./theme-toggle-BktovN-m.js";
import { createPortal } from "react-dom";
// resources/js/components/layout/site-container.tsx
function SiteContainer({ children, className, size = "default", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("mx-auto w-full px-4 sm:px-6 lg:px-8", size === "narrow" ? "max-w-3xl" : "max-w-7xl", className),
		...props,
		children
	});
}
// resources/js/components/ads/ad-consent.tsx
var STORAGE_KEY = "benchly.ads.consent";
var fallback = {
	consent: "granted",
	required: false,
	settingsOpen: false,
	openSettings: () => {},
	closeSettings: () => {},
	grant: () => {},
	deny: () => {}
};
var AdConsentContext = createContext(null);
function AdConsentProvider({ required, children }) {
	const [consent, setConsent] = useState(null);
	const [settingsOpen, setSettingsOpen] = useState(false);
	useEffect(() => {
		let stored = null;
		try {
			stored = window.localStorage.getItem(STORAGE_KEY);
		} catch {
			stored = null;
		}
		const next = stored === "granted" || stored === "denied" ? stored : null;
		setConsent(next);
		setSettingsOpen(next === null && required);
	}, [required]);
	useEffect(() => {
		const target = window;
		target.dataLayer = target.dataLayer ?? [];
		target.gtag = target.gtag ?? function gtag() {
			target.dataLayer?.push(arguments);
		};
		const granted = consent === "granted";
		target.gtag("consent", consent === null ? "default" : "update", {
			ad_storage: granted ? "granted" : "denied",
			ad_user_data: granted ? "granted" : "denied",
			ad_personalization: granted ? "granted" : "denied",
			analytics_storage: granted ? "granted" : "denied"
		});
	}, [consent]);
	const persist = useCallback((next) => {
		try {
			window.localStorage.setItem(STORAGE_KEY, next);
		} catch {}
		setConsent(next);
		setSettingsOpen(false);
	}, []);
	const value = useMemo(() => ({
		consent,
		required,
		settingsOpen,
		openSettings: () => setSettingsOpen(true),
		closeSettings: () => setSettingsOpen(false),
		grant: () => persist("granted"),
		deny: () => persist("denied")
	}), [
		consent,
		persist,
		required,
		settingsOpen
	]);
	return /* @__PURE__ */ jsx(AdConsentContext.Provider, {
		value,
		children
	});
}
function useAdConsent() {
	return useContext(AdConsentContext) ?? fallback;
}
function AdConsentBanner() {
	const { required, settingsOpen, grant, deny, closeSettings } = useAdConsent();
	if (!required || !settingsOpen) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-xl border bg-white p-4 shadow-lg sm:inset-x-6 sm:p-5",
		children: [/* @__PURE__ */ jsxs("div", {
			role: "dialog",
			"aria-labelledby": "ad-consent-title",
			"aria-describedby": "ad-consent-description",
			className: "flex flex-col gap-4 sm:flex-row sm:items-center",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsx("h2", {
					id: "ad-consent-title",
					className: "text-base font-semibold text-brand-heading",
					children: "Advertising cookies"
				}), /* @__PURE__ */ jsxs("p", {
					id: "ad-consent-description",
					className: "mt-1 text-sm leading-6 text-slate-600",
					children: [
						"We use Google AdSense and affiliate partners to keep these tools free. With your consent they may set cookies and use device identifiers to show and measure ads. Read our ",
						/* @__PURE__ */ jsx("a", {
							href: "/pages/privacy-policy",
							className: "font-semibold text-[var(--link)] underline underline-offset-2",
							children: "privacy policy"
						}),
						"."
					]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex shrink-0 flex-wrap gap-2",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: deny,
					className: "min-h-10 rounded-lg border px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50",
					children: "Reject non-essential"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: grant,
					className: "min-h-10 rounded-lg bg-brand-secondary px-4 text-sm font-semibold text-white hover:bg-brand-primary",
					children: "Accept ads"
				})]
			})]
		}), /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: closeSettings,
			className: "mt-3 text-xs font-semibold text-slate-500 underline underline-offset-2 hover:text-slate-700",
			children: "Close and keep current choice"
		})]
	});
}
// resources/js/components/layout/footer.tsx
var directory = [
	{
		label: "About",
		href: "/about"
	},
	{
		label: "Blog",
		href: "/blog"
	},
	{
		label: "PDF tool guide",
		href: "/pages/choose-the-right-pdf-tool"
	},
	{
		label: "Contact",
		href: "/contact"
	},
	{
		label: "Terms of use",
		href: "/pages/terms-of-use"
	},
	{
		label: "Privacy policy",
		href: "/pages/privacy-policy"
	}
];
function Footer() {
	const { props } = usePage();
	const { required: consentRequired, openSettings } = useAdConsent();
	const groups = (props.nav ?? []).flatMap((category) => category.groups).filter((group) => group.name !== null);
	return /* @__PURE__ */ jsx("footer", {
		className: "border-t bg-brand-primary text-(--footer-foreground)",
		children: /* @__PURE__ */ jsxs(SiteContainer, {
			className: "py-12 sm:py-14",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6",
					children: groups.map((group) => /* @__PURE__ */ jsxs("nav", {
						"aria-label": group.name ?? void 0,
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-base font-bold text-white",
							children: group.name
						}), /* @__PURE__ */ jsx("ul", {
							className: "mt-4 grid gap-3 text-sm",
							children: group.tools.map((tool) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								href: tool.route,
								className: "inline-flex min-h-6 items-center transition hover:text-brand-secondary-light focus-visible:text-brand-secondary-light",
								children: tool.name
							}) }, tool.id))
						})]
					}, group.id))
				}),
				/* @__PURE__ */ jsxs("nav", {
					"aria-label": "Footer directory",
					className: "mt-12 flex flex-wrap gap-x-6 gap-y-3 border-b border-white/15 pb-6 text-sm font-semibold text-white",
					children: [directory.map((link) => /* @__PURE__ */ jsx(Link, {
						href: link.href,
						className: "transition hover:text-brand-secondary-light focus-visible:text-brand-secondary-light",
						children: link.label
					}, link.href)), consentRequired && /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: openSettings,
						className: "text-left transition hover:text-brand-secondary-light focus-visible:text-brand-secondary-light",
						children: "Cookie settings"
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-5 pt-6 text-sm text-(--footer-muted) sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ jsx(Link, {
						href: "/",
						className: "inline-flex items-center",
						children: /* @__PURE__ */ jsx("img", {
							src: "/brand/benchly-labs-logo-light.png",
							alt: "Benchly Labs",
							className: "h-8 w-auto"
						})
					}), /* @__PURE__ */ jsxs("p", {
						className: "sm:ml-auto sm:text-right",
						children: [
							"© ",
							(/* @__PURE__ */ new Date()).getFullYear(),
							" Benchly Labs. Simple tools, thoughtfully built. ",
							/* @__PURE__ */ jsxs("span", {
								className: "whitespace-nowrap",
								children: ["Made with ", /* @__PURE__ */ jsx("span", {
									role: "img",
									"aria-label": "love",
									children: "❤️"
								})]
							})
						]
					})]
				})
			]
		})
	});
}
// resources/js/components/tools/tool-icon.tsx
var icons = {
	BadgeCheck,
	Binary,
	Braces,
	CaseUpper,
	Clock3,
	Columns2,
	Crop,
	FileImage,
	FileOutput,
	FilePlus2,
	Files,
	FileType2,
	FileX2,
	Fingerprint,
	ImageDown,
	Images,
	KeyRound,
	ListOrdered,
	ListX,
	LockOpen,
	Minimize2,
	QrCode,
	Repeat2,
	RotateCw,
	Scaling,
	ScanText,
	Scissors,
	ShieldCheck,
	Stamp,
	WholeWord
};
function ToolIcon({ icon, size = 20, className }) {
	const Icon = icons[icon] ?? Wrench;
	return /* @__PURE__ */ jsx(Icon, {
		"aria-hidden": "true",
		size,
		className
	});
}
// resources/js/components/navigation/mega-menu-featured-card.tsx
var tones = {
	"create-pdf": {
		surface: "bg-[#F1EAFE] dark:bg-[#2B2140]",
		icon: "text-[#7C3AED] dark:text-[#C4B5FD]"
	},
	"ocr-pdf": {
		surface: "bg-[#FFF0E6] dark:bg-[#3A2620]",
		icon: "text-[#EA580C] dark:text-[#FDBA74]"
	},
	"protect-pdf": {
		surface: "bg-[#FFE8EE] dark:bg-[#3B2029]",
		icon: "text-[#E11D48] dark:text-[#FDA4AF]"
	}
};
var fallbackTone = {
	surface: "bg-brand-soft dark:bg-[#172554]",
	icon: "text-brand-secondary dark:text-[#93C5FD]"
};
function MegaMenuFeaturedCard({ tool, active }) {
	const tone = tones[tool.id] ?? fallbackTone;
	return /* @__PURE__ */ jsxs(Link, {
		href: tool.route,
		"aria-current": active ? "page" : void 0,
		className: "group flex items-center gap-3 rounded-lg border bg-white p-2.5 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: cn("grid size-10 shrink-0 place-items-center rounded-lg", tone.surface, tone.icon),
				children: /* @__PURE__ */ jsx(ToolIcon, {
					icon: tool.icon,
					size: 18
				})
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsx("span", {
					className: "block truncate text-sm font-semibold text-brand-heading",
					children: tool.name
				}), /* @__PURE__ */ jsx("span", {
					className: "mt-0.5 line-clamp-2 block text-xs leading-5 text-slate-500",
					children: tool.shortDescription
				})]
			}),
			/* @__PURE__ */ jsx(ArrowRight, {
				"aria-hidden": "true",
				size: 16,
				className: cn("shrink-0 transition-transform duration-200 group-hover:translate-x-0.5", tone.icon)
			})
		]
	});
}
// resources/js/components/navigation/mega-menu.tsx
var CLOSE_DELAY_MS = 200;
var FEATURED_TOOL_IDS = [
	"create-pdf",
	"ocr-pdf",
	"protect-pdf"
];
var NAV_TOOL_IDS = [
	"create-pdf",
	"compress-pdf",
	"merge-pdf"
];
function MegaMenu({ categories, currentPath }) {
	const [openId, setOpenId] = useState(null);
	const triggers = useRef({});
	const panels = useRef({});
	const closeTimer = useRef(null);
	const cancelClose = () => {
		if (closeTimer.current) {
			clearTimeout(closeTimer.current);
			closeTimer.current = null;
		}
	};
	const open = (id) => {
		cancelClose();
		setOpenId(id);
	};
	const close = (id) => {
		cancelClose();
		setOpenId((current) => current === id ? null : current);
	};
	const scheduleClose = () => {
		cancelClose();
		closeTimer.current = setTimeout(() => setOpenId(null), CLOSE_DELAY_MS);
	};
	const focusFirstLink = (id) => window.requestAnimationFrame(() => panels.current[id]?.querySelector("a")?.focus());
	const closeAndRestoreFocus = (id) => {
		close(id);
		triggers.current[id]?.focus();
	};
	const onTriggerKeyDown = (event, index) => {
		const category = categories[index];
		if (event.key === "Escape") {
			closeAndRestoreFocus(category.id);
			return;
		}
		if (event.key === "ArrowDown") {
			event.preventDefault();
			open(category.id);
			focusFirstLink(category.id);
			return;
		}
		if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
			event.preventDefault();
			const next = categories[(index + (event.key === "ArrowRight" ? 1 : -1) + categories.length) % categories.length];
			open(next.id);
			triggers.current[next.id]?.focus();
		}
	};
	useEffect(() => {
		setOpenId(null);
	}, [currentPath]);
	useEffect(() => () => cancelClose(), []);
	if (categories.length === 0) return null;
	const isCurrentTool = (route) => currentPath === route;
	const allTools = categories.flatMap((category) => category.groups.flatMap((group) => group.tools));
	const navTools = NAV_TOOL_IDS.map((id) => allTools.find((tool) => tool.id === id)).filter((tool) => tool !== void 0);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [openId && createPortal(/* @__PURE__ */ jsx("div", {
		"aria-hidden": "true",
		onClick: () => setOpenId(null),
		className: "fixed inset-0 z-20 bg-brand-primary/25 backdrop-blur-sm"
	}), document.body), /* @__PURE__ */ jsx("nav", {
		"aria-label": "Primary",
		className: "hidden items-center justify-center lg:flex",
		onMouseLeave: scheduleClose,
		onBlur: (event) => {
			if (!event.currentTarget.contains(event.relatedTarget)) scheduleClose();
		},
		children: /* @__PURE__ */ jsxs("ul", {
			className: "flex items-center gap-1",
			children: [categories.map((category, index) => {
				const panelId = `nav-panel-${category.id}`;
				const triggerId = `nav-trigger-${category.id}`;
				const isOpen = openId === category.id;
				const categoryTools = category.groups.flatMap((group) => group.tools);
				const featuredTools = FEATURED_TOOL_IDS.map((id) => categoryTools.find((tool) => tool.id === id)).filter((tool) => tool !== void 0);
				const featuredIds = new Set(featuredTools.map((tool) => tool.id));
				const otherGroups = category.groups.map((group) => ({
					...group,
					tools: group.tools.filter((tool) => !featuredIds.has(tool.id))
				})).filter((group) => group.tools.length > 0);
				return /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("button", {
					ref: (element) => {
						triggers.current[category.id] = element;
					},
					type: "button",
					id: triggerId,
					"aria-expanded": isOpen,
					"aria-controls": panelId,
					"aria-haspopup": "true",
					onMouseEnter: () => open(category.id),
					onClick: () => isOpen ? close(category.id) : open(category.id),
					onKeyDown: (event) => onTriggerKeyDown(event, index),
					className: "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-lg font-semibold text-slate-700 transition-colors hover:text-brand-secondary aria-expanded:text-brand-ink",
					children: [category.name, /* @__PURE__ */ jsx(ChevronDown, {
						"aria-hidden": "true",
						size: 16,
						className: cn("transition-transform", isOpen && "rotate-180")
					})]
				}), /* @__PURE__ */ jsx("div", {
					ref: (element) => {
						panels.current[category.id] = element;
					},
					id: panelId,
					hidden: !isOpen,
					role: "group",
					"aria-label": category.name,
					onMouseEnter: cancelClose,
					onKeyDown: (event) => {
						if (event.key === "Escape") closeAndRestoreFocus(category.id);
					},
					className: "absolute inset-x-0 top-full z-20 flex justify-center px-4 pt-2 sm:px-6",
					children: /* @__PURE__ */ jsx("div", {
						className: "w-full max-w-6xl overflow-hidden rounded-2xl border bg-white shadow-2xl",
						children: /* @__PURE__ */ jsx("div", {
							className: "p-4 sm:p-5",
							children: /* @__PURE__ */ jsxs("div", {
								className: cn("grid items-start gap-5", featuredTools.length > 0 && "lg:grid-cols-[280px_minmax(0,1fr)]"),
								children: [featuredTools.length > 0 && /* @__PURE__ */ jsxs("aside", {
									"aria-label": "Featured tools",
									children: [/* @__PURE__ */ jsx("p", {
										className: "text-xs font-bold uppercase tracking-[0.16em] text-slate-400",
										children: "Featured tools"
									}), /* @__PURE__ */ jsx("div", {
										className: "mt-3 grid gap-2",
										children: featuredTools.map((tool) => /* @__PURE__ */ jsx(MegaMenuFeaturedCard, {
											tool,
											active: isCurrentTool(tool.route)
										}, tool.id))
									})]
								}), otherGroups.length > 0 && /* @__PURE__ */ jsxs("div", {
									className: cn("min-w-0", featuredTools.length > 0 && "lg:border-l lg:pl-5"),
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "text-xs font-bold uppercase tracking-[0.16em] text-slate-400",
											children: "Other PDF tools"
										}),
										/* @__PURE__ */ jsx("div", {
											className: "mt-3 grid grid-cols-2 gap-x-8 gap-y-5 lg:grid-cols-3",
											children: otherGroups.map((group) => /* @__PURE__ */ jsxs("section", {
												"aria-labelledby": `nav-group-${category.id}-${group.id}`,
												children: [group.name && /* @__PURE__ */ jsx("h3", {
													id: `nav-group-${category.id}-${group.id}`,
													className: "text-sm font-semibold text-brand-heading",
													children: group.name
												}), /* @__PURE__ */ jsx("ul", {
													className: cn("space-y-1.5", group.name && "mt-2"),
													children: group.tools.map((tool) => {
														const active = isCurrentTool(tool.route);
														return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
															href: tool.route,
															"aria-current": active ? "page" : void 0,
															className: cn("inline-flex text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary", active && "text-brand-ink"),
															children: tool.name
														}) }, tool.id);
													})
												})]
											}, group.id))
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-4",
											children: [/* @__PURE__ */ jsxs(Link, {
												href: category.route,
												className: "inline-flex items-center gap-1.5 text-sm font-semibold text-brand-secondary transition-colors hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
												children: ["All PDF tools", /* @__PURE__ */ jsx(ArrowRight, {
													"aria-hidden": "true",
													size: 15
												})]
											}), category.id === "pdf" && /* @__PURE__ */ jsx(Link, {
												href: "/pages/choose-the-right-pdf-tool",
												className: "inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
												children: "Not sure which tool? Read the guide"
											})]
										})
									]
								})]
							})
						})
					})
				})] }, category.id);
			}), navTools.map((tool) => {
				const active = isCurrentTool(tool.route);
				const featured = tool.id === "create-pdf";
				return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
					href: tool.route,
					"aria-current": active ? "page" : void 0,
					className: cn("relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-2 text-lg font-semibold text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary", active && "text-brand-ink after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-accent"),
					children: [tool.name, featured && /* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-0.5 rounded-full bg-brand-accent/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700",
						children: [/* @__PURE__ */ jsx(Star, {
							"aria-hidden": "true",
							size: 10,
							className: "fill-current"
						}), "Featured"]
					})]
				}) }, tool.id);
			})]
		})
	})] });
}
// resources/js/components/navigation/mobile-navigation.tsx
function MobileNavigation({ categories, currentPath, onNavigate }) {
	const [expanded, setExpanded] = useState(null);
	const primaryCategory = categories[0];
	return /* @__PURE__ */ jsx("nav", {
		id: "mobile-navigation",
		className: "max-h-[calc(100vh-4rem)] overflow-y-auto border-t bg-white py-3 lg:hidden",
		"aria-label": "Mobile navigation",
		children: /* @__PURE__ */ jsxs(SiteContainer, { children: [
			primaryCategory && /* @__PURE__ */ jsxs("div", {
				className: "-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 sm:mx-0 sm:flex-wrap sm:px-0",
				children: [/* @__PURE__ */ jsx(Link, {
					href: primaryCategory.route,
					onClick: onNavigate,
					"aria-current": currentPath === primaryCategory.route ? "page" : void 0,
					className: "inline-flex h-9 shrink-0 items-center rounded-full border bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-secondary hover:text-brand-secondary",
					children: primaryCategory.name
				}), primaryCategory.groups.map((group) => /* @__PURE__ */ jsx(Link, {
					href: `${primaryCategory.route}#group-${group.id}`,
					onClick: (event) => {
						onNavigate();
						if (currentPath !== primaryCategory.route) return;
						event.preventDefault();
						document.getElementById(`group-${group.id}`)?.scrollIntoView({
							behavior: "smooth",
							block: "start"
						});
						window.history.replaceState({}, "", `${primaryCategory.route}#group-${group.id}`);
					},
					className: "inline-flex h-9 shrink-0 items-center rounded-full border bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-secondary hover:text-brand-secondary",
					children: group.name
				}, group.id))]
			}),
			categories.map((category) => {
				const isOpen = expanded === category.id;
				const panelId = `mobile-panel-${category.id}`;
				return /* @__PURE__ */ jsxs("div", {
					className: "border-b last:border-b-0",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						"aria-expanded": isOpen,
						"aria-controls": panelId,
						onClick: () => setExpanded(isOpen ? null : category.id),
						className: "flex min-h-11 w-full items-center justify-between rounded px-3 py-2.5 text-left font-semibold text-slate-700 transition-colors hover:text-brand-secondary",
						children: [category.name, /* @__PURE__ */ jsx(ChevronDown, {
							"aria-hidden": "true",
							size: 18,
							className: cn("transition-transform", isOpen && "rotate-180")
						})]
					}), /* @__PURE__ */ jsx("div", {
						id: panelId,
						hidden: !isOpen,
						className: "pb-2",
						children: category.groups.map((group) => /* @__PURE__ */ jsxs("div", {
							className: "pt-1",
							children: [group.name && /* @__PURE__ */ jsx("p", {
								className: "px-3 pt-2 text-xs font-bold uppercase tracking-wide text-slate-400",
								children: group.name
							}), /* @__PURE__ */ jsx("ul", { children: group.tools.map((tool) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								href: tool.route,
								onClick: onNavigate,
								"aria-current": currentPath === tool.route ? "page" : void 0,
								className: "flex min-h-11 items-center rounded px-3 py-2 text-sm text-slate-700 transition-colors hover:text-brand-secondary",
								children: tool.name
							}) }, tool.id)) })]
						}, group.id))
					})]
				}, category.id);
			}),
			/* @__PURE__ */ jsx(Link, {
				href: "/pages/choose-the-right-pdf-tool",
				onClick: onNavigate,
				"aria-current": currentPath === "/pages/choose-the-right-pdf-tool" ? "page" : void 0,
				className: "flex min-h-11 items-center rounded px-3 py-2.5 font-semibold text-slate-700 transition-colors hover:text-brand-secondary",
				children: "PDF tool guide"
			}),
			/* @__PURE__ */ jsx(Link, {
				href: "/blog",
				onClick: onNavigate,
				"aria-current": currentPath.startsWith("/blog") ? "page" : void 0,
				className: "flex min-h-11 items-center rounded px-3 py-2.5 font-semibold text-slate-700 transition-colors hover:text-brand-secondary",
				children: "Blog"
			})
		] })
	});
}
// resources/js/components/navigation/tool-search-dialog.tsx
function ToolSearchDialog({ tools, open, onClose }) {
	const [query, setQuery] = useState("");
	const input = useRef(null);
	useEffect(() => {
		if (!open) return;
		setQuery("");
		const close = (event) => {
			if (event.key === "Escape") onClose();
		};
		const focus = window.setTimeout(() => input.current?.focus(), 0);
		document.addEventListener("keydown", close);
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", close);
			document.body.style.overflow = "";
			window.clearTimeout(focus);
		};
	}, [open, onClose]);
	const results = useMemo(() => {
		const term = query.trim().toLowerCase();
		return term === "" ? tools : tools.filter((tool) => `${tool.name} ${tool.shortDescription}`.toLowerCase().includes(term));
	}, [query, tools]);
	if (!open) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-20 backdrop-blur-sm sm:pt-28",
		onClick: onClose,
		children: /* @__PURE__ */ jsxs("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "tool-search-title",
			className: "w-full max-w-xl overflow-hidden rounded-2xl border bg-white shadow-2xl",
			onClick: (event) => event.stopPropagation(),
			children: [
				/* @__PURE__ */ jsx("h2", {
					id: "tool-search-title",
					className: "sr-only",
					children: "Search PDF tools"
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3 border-b px-4",
					children: [
						/* @__PURE__ */ jsx(Search, {
							"aria-hidden": "true",
							size: 20,
							className: "shrink-0 text-slate-400"
						}),
						/* @__PURE__ */ jsx("input", {
							ref: input,
							type: "search",
							value: query,
							onChange: (event) => setQuery(event.target.value),
							placeholder: "Search PDF tools…",
							"aria-label": "Search PDF tools",
							className: "h-14 w-full bg-transparent text-base outline-none placeholder:text-slate-400"
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Close search",
							className: "grid size-9 shrink-0 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary",
							children: /* @__PURE__ */ jsx(X, {
								"aria-hidden": "true",
								size: 18
							})
						})
					]
				}),
				/* @__PURE__ */ jsxs("p", {
					"aria-live": "polite",
					className: "px-4 pt-3 text-xs font-semibold uppercase tracking-wide text-slate-500",
					children: [
						results.length,
						" ",
						results.length === 1 ? "tool" : "tools"
					]
				}),
				/* @__PURE__ */ jsx("ul", {
					className: "max-h-[min(60vh,26rem)] overflow-y-auto p-2",
					children: results.map((tool) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, {
						href: tool.route,
						onClick: onClose,
						className: "group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: [/* @__PURE__ */ jsx("span", {
							className: "grid size-9 shrink-0 place-items-center rounded-lg bg-[var(--accent)] text-[var(--primary)]",
							children: /* @__PURE__ */ jsx(ToolIcon, {
								icon: tool.icon,
								size: 18
							})
						}), /* @__PURE__ */ jsxs("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block text-sm font-semibold text-brand-strong transition-colors group-hover:text-brand-secondary",
								children: tool.name
							}), /* @__PURE__ */ jsx("span", {
								className: "block truncate text-xs text-slate-500",
								children: tool.shortDescription
							})]
						})]
					}) }, tool.id))
				}),
				results.length === 0 && /* @__PURE__ */ jsxs("p", {
					className: "px-4 pb-5 text-sm text-slate-500",
					children: [
						"No tools match “",
						query.trim(),
						"”."
					]
				})
			]
		})
	});
}
// resources/js/components/layout/header.tsx
function Header() {
	const { url, props } = usePage();
	const [open, setOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const menuButton = useRef(null);
	const categories = props.nav ?? [];
	const tools = categories.flatMap((category) => category.groups).flatMap((group) => group.tools);
	const currentPath = url.split(/[?#]/, 1)[0];
	const closeSearch = useCallback(() => setSearchOpen(false), []);
	useEffect(() => {
		if (!open) return;
		const close = (event) => {
			if (event.key === "Escape") {
				setOpen(false);
				menuButton.current?.focus();
			}
		};
		document.addEventListener("keydown", close);
		return () => document.removeEventListener("keydown", close);
	}, [open]);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("header", {
		className: "sticky top-0 z-30 border-b bg-[var(--surface)]/95 backdrop-blur",
		children: [/* @__PURE__ */ jsxs(SiteContainer, {
			className: "grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-6",
			children: [
				/* @__PURE__ */ jsxs(Link, {
					href: "/",
					"aria-current": currentPath === "/" ? "page" : void 0,
					className: "shrink-0 justify-self-start",
					onClick: () => setOpen(false),
					children: [/* @__PURE__ */ jsx("img", {
						src: "/brand/benchly-labs-logo.png",
						alt: "Benchly Labs",
						className: "h-7 w-auto dark:hidden sm:h-8"
					}), /* @__PURE__ */ jsx("img", {
						src: "/brand/benchly-labs-logo-light.png",
						alt: "Benchly Labs",
						className: "hidden h-7 w-auto dark:block sm:h-8"
					})]
				}),
				/* @__PURE__ */ jsx(MegaMenu, {
					categories,
					currentPath
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1 justify-self-end",
					children: [
						/* @__PURE__ */ jsx(ThemeToggle, {}),
						/* @__PURE__ */ jsx(Link, {
							href: "/blog",
							"aria-current": currentPath.startsWith("/blog") ? "page" : void 0,
							className: "hidden rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-brand-secondary lg:inline-flex",
							children: "Blog"
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => {
								setOpen(false);
								setSearchOpen(true);
							},
							className: "grid size-10 place-items-center rounded-md text-slate-600 transition-colors hover:text-brand-secondary",
							"aria-label": "Search PDF tools",
							children: /* @__PURE__ */ jsx(Search, {
								"aria-hidden": "true",
								size: 19
							})
						}),
						/* @__PURE__ */ jsx("button", {
							ref: menuButton,
							type: "button",
							onClick: () => setOpen((value) => !value),
							className: "grid size-11 place-items-center rounded-md text-slate-600 transition-colors hover:text-brand-secondary lg:hidden",
							"aria-expanded": open,
							"aria-controls": "mobile-navigation",
							"aria-label": open ? "Close navigation" : "Open navigation",
							children: open ? /* @__PURE__ */ jsx(X, { "aria-hidden": "true" }) : /* @__PURE__ */ jsx(Menu, { "aria-hidden": "true" })
						})
					]
				})
			]
		}), open && /* @__PURE__ */ jsx(MobileNavigation, {
			categories,
			currentPath,
			onNavigate: () => setOpen(false)
		})]
	}), /* @__PURE__ */ jsx(ToolSearchDialog, {
		tools,
		open: searchOpen,
		onClose: closeSearch
	})] });
}
// resources/js/layouts/app-layout.tsx
function AppLayout({ children, showHeader = true }) {
	const { props } = usePage();
	return /* @__PURE__ */ jsxs(AdConsentProvider, {
		required: props.adConsentRequired ?? false,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex min-h-screen flex-col",
			children: [
				showHeader && /* @__PURE__ */ jsx(Header, {}),
				/* @__PURE__ */ jsx("div", {
					className: "min-w-0 flex-1",
					children
				}),
				/* @__PURE__ */ jsx(Footer, {})
			]
		}), /* @__PURE__ */ jsx(AdConsentBanner, {})]
	});
}
export { SiteContainer as i, ToolIcon as n, useAdConsent as r, AppLayout as t };
