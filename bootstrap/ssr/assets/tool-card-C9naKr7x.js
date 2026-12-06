import { In as cn } from "./theme-toggle-BktovN-m.js";
import { n as ToolIcon, r as useAdConsent } from "./app-layout-G3mmskdT.js";
import { Link } from "@inertiajs/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
// resources/js/components/ads/ad-slot.tsx
var ADSENSE_SCRIPT = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
var adsenseLoader = null;
function loadAdsense(client) {
	if (adsenseLoader) return adsenseLoader;
	adsenseLoader = new Promise((resolve, reject) => {
		if (document.querySelector("script[data-benchly-adsense]")) {
			resolve();
			return;
		}
		const script = document.createElement("script");
		script.src = `${ADSENSE_SCRIPT}?client=${encodeURIComponent(client)}`;
		script.async = true;
		script.crossOrigin = "anonymous";
		script.dataset.benchlyAdsense = "true";
		script.onload = () => resolve();
		script.onerror = () => reject(/* @__PURE__ */ new Error("AdSense failed to load."));
		document.head.appendChild(script);
	});
	return adsenseLoader;
}
function AdSenseUnit({ creative, minHeight }) {
	useEffect(() => {
		let cancelled = false;
		loadAdsense(creative.client).then(() => {
			if (cancelled) return;
			const target = window;
			target.adsbygoogle = target.adsbygoogle ?? [];
			try {
				target.adsbygoogle.push({});
			} catch {}
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [creative.client, creative.slot]);
	return /* @__PURE__ */ jsx("ins", {
		className: "adsbygoogle block w-full",
		style: {
			display: "block",
			minHeight
		},
		"data-ad-client": creative.client,
		"data-ad-slot": creative.slot,
		"data-ad-format": "auto",
		"data-full-width-responsive": "true",
		"data-adtest": creative.testMode ? "on" : void 0
	});
}
function ManagedCreative({ creative }) {
	if (creative.html) return /* @__PURE__ */ jsx("div", {
		className: "max-w-full [&_a]:inline-block [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full",
		dangerouslySetInnerHTML: { __html: creative.html }
	});
	if (creative.format === "link") return /* @__PURE__ */ jsx("a", {
		href: creative.clickUrl,
		rel: "sponsored nofollow noopener",
		target: "_blank",
		className: "text-sm font-semibold text-[var(--link)] underline underline-offset-2",
		children: creative.name
	});
	if (creative.imageUrl) return /* @__PURE__ */ jsx("a", {
		href: creative.clickUrl,
		rel: "sponsored nofollow noopener",
		target: "_blank",
		className: "inline-block max-w-full",
		children: /* @__PURE__ */ jsx("img", {
			src: creative.imageUrl,
			alt: creative.altText ?? creative.name,
			className: "mx-auto h-auto max-w-full",
			loading: "lazy"
		})
	});
	return null;
}
function AdSlot({ placement, config, variant = "banner", showLabel = true }) {
	const { consent } = useAdConsent();
	const creative = config.creatives?.[placement];
	const minHeight = config.placements?.[placement]?.min_height ?? 90;
	const consentBlocked = config.consentRequired && consent !== "granted";
	if (!config.enabled || !creative || consentBlocked) return null;
	return /* @__PURE__ */ jsxs("aside", {
		"aria-label": "Advertisement",
		"data-placement": placement,
		className: cn("flex flex-col items-center justify-center gap-1 overflow-hidden", variant === "rail" && "rounded-lg", variant === "card" && "w-full rounded-lg [&_img]:max-h-[280px] [&_img]:w-auto [&_img]:object-contain", variant === "banner" && "my-5 w-full"),
		style: { minHeight },
		children: [showLabel && creative.type === "managed" && /* @__PURE__ */ jsx("span", {
			className: "text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400",
			children: "Sponsored"
		}), creative.type === "managed" ? /* @__PURE__ */ jsx(ManagedCreative, { creative }) : /* @__PURE__ */ jsx(AdSenseUnit, {
			creative,
			minHeight
		})]
	});
}
// resources/js/components/tools/tool-card.tsx
function ToolCard({ tool, label }) {
	return /* @__PURE__ */ jsxs(Link, {
		href: tool.route,
		"aria-label": `Open ${tool.name}`,
		className: "group flex flex-col rounded-xl border bg-white p-3",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-3",
			children: [/* @__PURE__ */ jsx("span", {
				className: "grid size-12 shrink-0 place-items-center rounded-xl bg-brand-secondary/20 text-brand-secondary",
				children: /* @__PURE__ */ jsx(ToolIcon, {
					icon: tool.icon,
					size: 24
				})
			}), /* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ jsx("h3", {
					className: "text-lg font-semibold tracking-tight",
					children: tool.name
				}), label && /* @__PURE__ */ jsx("p", {
					className: "mt-0 text-xs font-medium tracking-wide text-(--link)",
					children: label
				})]
			})]
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-3 flex-1 text-md leading-6 text-slate-600",
			children: tool.shortDescription
		})]
	});
}
export { AdSlot as n, ToolCard as t };
