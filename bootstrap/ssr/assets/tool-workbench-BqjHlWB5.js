import { At as LockKeyhole, C as CheckCircle2, In as cn, Nn as X, T as ChevronDown, Y as FileText, _n as Star, c as ArrowRight, ct as HeartHandshake, kt as LoaderCircleIcon, ln as Send, r as AlertTriangle, w as CheckIcon, z as Download } from "./theme-toggle-BktovN-m.js";
import { t as Button } from "./button-BFI7a_uE.js";
import { a as SelectLabel, i as SelectItem, n as SelectContent, o as SelectTrigger, r as SelectGroup, s as SelectValue, t as Select } from "./select-CBFILR8-.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { i as SiteContainer, r as useAdConsent } from "./app-layout-G3mmskdT.js";
import { n as AdSlot } from "./tool-card-C9naKr7x.js";
import { a as setFileHandoff, o as workflowActionGroups, s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Link, router, useForm, usePage } from "@inertiajs/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Children, createContext, forwardRef, isValidElement, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { Progress as Progress$1 } from "@base-ui/react/progress";
// resources/js/components/ads/floating-interstitial.tsx
function storageKey(placement, state) {
	return `benchly.ads.interstitial.${placement}.${state}`;
}
function FloatingInterstitial({ placement, config, visible, delayMs = 7e3 }) {
	const [dismissed, setDismissed] = useState(() => {
		if (typeof window === "undefined") return false;
		try {
			return window.sessionStorage.getItem(storageKey(placement, "dismissed")) === "1";
		} catch {
			return false;
		}
	});
	const [shown, setShown] = useState(() => {
		if (typeof window === "undefined") return false;
		try {
			return window.sessionStorage.getItem(storageKey(placement, "shown")) === "1";
		} catch {
			return false;
		}
	});
	const [open, setOpen] = useState(false);
	const { consent } = useAdConsent();
	const creative = config.creatives?.[placement];
	const consentBlocked = config.consentRequired && consent !== "granted";
	const canRender = config.enabled && Boolean(creative) && !consentBlocked && !dismissed;
	useEffect(() => {
		if (!visible) {
			setOpen(false);
			return;
		}
		if (!canRender || shown) return;
		const timer = window.setTimeout(() => {
			setOpen(true);
			setShown(true);
			try {
				window.sessionStorage.setItem(storageKey(placement, "shown"), "1");
			} catch {}
		}, Math.max(0, delayMs));
		return () => window.clearTimeout(timer);
	}, [
		canRender,
		delayMs,
		placement,
		shown,
		visible
	]);
	const dismiss = useCallback(() => {
		setOpen(false);
		setDismissed(true);
		try {
			window.sessionStorage.setItem(storageKey(placement, "dismissed"), "1");
		} catch {}
	}, [placement]);
	useEffect(() => {
		if (!open) return;
		const handleKeyDown = (event) => {
			if (event.key === "Escape") dismiss();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [dismiss, open]);
	if (!open || !canRender) return null;
	return /* @__PURE__ */ jsx("div", {
		role: "complementary",
		"aria-label": "Sponsored message",
		className: "fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[320px]",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-h-[min(70vh,360px)] overflow-y-auto rounded-xl border bg-white p-2 shadow-xl",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between px-1 pb-1",
				children: [/* @__PURE__ */ jsx("span", {
					className: "text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400",
					children: "Sponsored"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: dismiss,
					"aria-label": "Close advertisement",
					className: "grid size-7 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: /* @__PURE__ */ jsx(X, {
						"aria-hidden": "true",
						size: 14
					})
				})]
			}), /* @__PURE__ */ jsx(AdSlot, {
				placement,
				config,
				variant: "card",
				showLabel: false
			})]
		})
	});
}
// resources/js/components/tools/file-action-recommendations.tsx
var actionKey = (action) => `${action.toolId}:${action.outputFormat ?? "default"}`;
function FileActionRecommendations({ file, sourceFormat, manifest, currentToolId }) {
	const groups = workflowActionGroups(manifest, sourceFormat, currentToolId);
	const actions = groups.flatMap((group) => group.actions);
	const [selectedKey, setSelectedKey] = useState(actions[0] ? actionKey(actions[0]) : "");
	const selected = actions.find((action) => actionKey(action) === selectedKey);
	if (!actions.length) return /* @__PURE__ */ jsx("p", {
		className: "text-sm text-slate-600",
		children: "No other compatible actions are available for this file."
	});
	const continueWithAction = () => {
		if (!selected) return;
		setFileHandoff({
			file,
			sourceFormat,
			action: selected,
			origin: "tool"
		});
		track("workflow_action_changed", {
			source_format: sourceFormat,
			tool_slug: selected.toolId,
			operation: selected.operation
		});
		router.visit(selected.route);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-xl border bg-white p-4 text-left sm:p-5",
		children: [
			/* @__PURE__ */ jsx("h3", {
				className: "font-bold",
				children: "Choose another action"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm text-slate-600",
				children: "Your original file stays in this browser tab."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 flex flex-col gap-3 sm:flex-row",
				children: [/* @__PURE__ */ jsxs(Select, {
					value: selectedKey,
					onValueChange: setSelectedKey,
					children: [/* @__PURE__ */ jsx(SelectTrigger, {
						"aria-label": "Choose another compatible action",
						className: "flex-1",
						children: /* @__PURE__ */ jsx(SelectValue, {})
					}), /* @__PURE__ */ jsx(SelectContent, {
						className: "z-[70]",
						children: groups.map((group) => /* @__PURE__ */ jsxs(SelectGroup, { children: [/* @__PURE__ */ jsx(SelectLabel, { children: group.label }), group.actions.map((action) => /* @__PURE__ */ jsx(SelectItem, {
							value: actionKey(action),
							children: action.label
						}, actionKey(action)))] }, group.key))
					})]
				}), /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: continueWithAction,
					className: "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 font-semibold text-white hover:bg-brand-primary",
					children: ["Continue ", /* @__PURE__ */ jsx(ArrowRight, { size: 18 })]
				})]
			})
		]
	});
}
// resources/js/components/tools/file-workflow-actions.tsx
function FileWorkflowActions({ file, sourceFormat, manifest, currentToolId, startAgainLabel, onStartAgain, layout = "inline" }) {
	const [changing, setChanging] = useState(false);
	const stacked = layout === "stacked";
	const restart = () => {
		track("workflow_restarted", { tool_slug: currentToolId });
		onStartAgain();
	};
	const toggleActions = () => {
		setChanging((value) => {
			if (!value) track("workflow_action_change_opened", {
				tool_slug: currentToolId,
				source_format: sourceFormat ?? "unknown"
			});
			return !value;
		});
	};
	const actionButtonClass = stacked ? "w-full rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-brand-strong transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary" : "rounded-lg border bg-white px-5 py-2.5 font-semibold transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary";
	return /* @__PURE__ */ jsxs("div", {
		className: stacked ? "grid gap-2" : "mt-5",
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("flex", stacked ? "flex-col gap-2" : "flex-wrap justify-center gap-3"),
			children: [/* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: restart,
				className: actionButtonClass,
				children: startAgainLabel
			}), file && sourceFormat && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: toggleActions,
				"aria-expanded": changing,
				className: cn(actionButtonClass, "border-brand-secondary/30 bg-brand-soft text-brand-ink"),
				children: "Change action"
			})]
		}), changing && file && sourceFormat && /* @__PURE__ */ jsx("div", {
			className: stacked ? "" : "mt-4",
			children: /* @__PURE__ */ jsx(FileActionRecommendations, {
				file,
				sourceFormat,
				manifest,
				currentToolId
			})
		})]
	});
}
// resources/js/components/tools/tool-supporting-content.tsx
function ToolSupportingShell({ children }) {
	return /* @__PURE__ */ jsx("div", {
		className: "mx-auto max-w-3xl space-y-5",
		children
	});
}
function ToolHowTo({ steps, title, children }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "rounded-lg bg-white p-5",
		children: [
			/* @__PURE__ */ jsx("h2", {
				className: "text-lg font-semibold",
				children: title
			}),
			/* @__PURE__ */ jsx("ol", {
				className: "mt-2 list-decimal space-y-2 pl-5 text-md leading-6 text-slate-600",
				children: steps.map((step, index) => /* @__PURE__ */ jsx("li", { children: step }, index))
			}),
			children
		]
	});
}
function ToolWhatItDoes({ items, title }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "rounded-lg bg-white p-5",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "text-lg font-semibold",
			children: title
		}), /* @__PURE__ */ jsx("ul", {
			className: "mt-2 space-y-2 text-md leading-6 text-slate-600",
			children: items.map((item, index) => /* @__PURE__ */ jsx("li", { children: item }, index))
		})]
	});
}
function ToolLimits({ items, title = "Before you start" }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "rounded-lg bg-white p-5",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "text-lg font-semibold",
			children: title
		}), /* @__PURE__ */ jsx("dl", {
			className: "mt-2 grid grid-cols-2 gap-3 text-md",
			children: items.map((item) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
				className: "text-slate-500",
				children: item.label
			}), /* @__PURE__ */ jsx("dd", {
				className: "font-semibold",
				children: item.value
			})] }, item.label))
		})]
	});
}
function ToolUses({ uses, title = "Common uses" }) {
	return /* @__PURE__ */ jsxs("section", {
		className: "rounded-lg bg-slate-50 p-5",
		children: [/* @__PURE__ */ jsx("h2", {
			className: "font-semibold",
			children: title
		}), /* @__PURE__ */ jsx("div", {
			className: "mt-3 flex flex-wrap gap-2",
			children: uses.map((use) => /* @__PURE__ */ jsx("span", {
				className: "rounded-full border bg-white px-3 py-1.5 text-sm font-medium text-slate-600",
				children: use
			}, use))
		})]
	});
}
function ToolFaq({ faqs, defaultOpen = false, canonical }) {
	const { url, props } = usePage();
	const baseUrl = (props.appUrl ?? "").replace(/\/$/, "");
	const path = (canonical ?? `${baseUrl}${url}`).split(/[?#]/, 1)[0];
	const structuredFaqs = faqs.filter((faq) => typeof faq.answer === "string").map((faq) => ({
		"@type": "Question",
		name: faq.question,
		acceptedAnswer: {
			"@type": "Answer",
			text: faq.answer
		}
	}));
	return /* @__PURE__ */ jsxs("section", { children: [
		/* @__PURE__ */ jsx("h2", {
			className: "text-xl font-bold",
			children: "Frequently asked questions"
		}),
		/* @__PURE__ */ jsx("div", {
			className: "mt-4 space-y-2",
			children: faqs.map((faq, index) => /* @__PURE__ */ jsxs("details", {
				open: defaultOpen && index === 0 ? true : void 0,
				className: "group rounded-lg border bg-white p-4",
				children: [/* @__PURE__ */ jsxs("summary", {
					className: "flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: [faq.question, /* @__PURE__ */ jsx(ChevronDown, {
						"aria-hidden": "true",
						size: 17,
						className: "shrink-0 text-slate-400 transition-transform group-open:rotate-180"
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-2 text-md leading-6 text-slate-600",
					children: faq.answer
				})]
			}, faq.question))
		}),
		structuredFaqs.length > 0 && /* @__PURE__ */ jsx("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify({
				"@context": "https://schema.org",
				"@type": "FAQPage",
				"@id": `${path}#faq`,
				mainEntity: structuredFaqs
			}).replace(/</g, "\\u003c") }
		})
	] });
}
// resources/js/components/reui/stepper.tsx
var StepperContext = createContext(void 0);
var StepItemContext = createContext(void 0);
function useStepper() {
	const ctx = useContext(StepperContext);
	if (!ctx) throw new Error("useStepper must be used within a Stepper");
	return ctx;
}
function useStepItem() {
	const ctx = useContext(StepItemContext);
	if (!ctx) throw new Error("useStepItem must be used within a StepperItem");
	return ctx;
}
function Stepper({ defaultValue = 1, value, onValueChange, orientation = "horizontal", className, children, indicators = {}, ...props }) {
	const [activeStep, setActiveStep] = useState(defaultValue);
	const [triggerNodes, setTriggerNodes] = useState([]);
	const registerTrigger = useCallback((node) => {
		setTriggerNodes((prev) => {
			if (node && !prev.includes(node)) return [...prev, node];
			else if (!node && prev.includes(node)) return prev.filter((n) => n !== node);
			else return prev;
		});
	}, []);
	const handleSetActiveStep = useCallback((step) => {
		if (value === void 0) setActiveStep(step);
		onValueChange?.(step);
	}, [value, onValueChange]);
	const currentStep = value ?? activeStep;
	const focusTrigger = (idx) => {
		if (triggerNodes[idx]) triggerNodes[idx].focus();
	};
	const focusNext = (currentIdx) => focusTrigger((currentIdx + 1) % triggerNodes.length);
	const focusPrev = (currentIdx) => focusTrigger((currentIdx - 1 + triggerNodes.length) % triggerNodes.length);
	const focusFirst = () => focusTrigger(0);
	const focusLast = () => focusTrigger(triggerNodes.length - 1);
	const contextValue = useMemo(() => ({
		activeStep: currentStep,
		setActiveStep: handleSetActiveStep,
		stepsCount: Children.toArray(children).filter((child) => isValidElement(child) && child.type.displayName === "StepperItem").length,
		orientation,
		registerTrigger,
		focusNext,
		focusPrev,
		focusFirst,
		focusLast,
		triggerNodes,
		indicators
	}), [
		currentStep,
		handleSetActiveStep,
		children,
		orientation,
		registerTrigger,
		triggerNodes
	]);
	return /* @__PURE__ */ jsx(StepperContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsx("div", {
			role: "tablist",
			"aria-orientation": orientation,
			"data-slot": "stepper",
			className: cn("w-full", className),
			"data-orientation": orientation,
			...props,
			children
		})
	});
}
function StepperItem({ step, completed = false, disabled = false, loading = false, className, children, ...props }) {
	const { activeStep } = useStepper();
	const state = completed || step < activeStep ? "completed" : activeStep === step ? "active" : "inactive";
	const isLoading = loading && step === activeStep;
	return /* @__PURE__ */ jsx(StepItemContext.Provider, {
		value: {
			step,
			state,
			isDisabled: disabled,
			isLoading
		},
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "stepper-item",
			className: cn("group/step flex items-center justify-center not-last:flex-1 group-data-[orientation=horizontal]/stepper-nav:flex-row group-data-[orientation=vertical]/stepper-nav:flex-col", className),
			"data-state": state,
			...isLoading ? { "data-loading": true } : {},
			...props,
			children
		})
	});
}
function StepperTrigger({ className, children, tabIndex, render, ...props }) {
	const { state, isLoading } = useStepItem();
	const { setActiveStep, activeStep, registerTrigger, triggerNodes, focusNext, focusPrev, focusFirst, focusLast } = useStepper();
	const { step, isDisabled } = useStepItem();
	const isSelected = activeStep === step;
	const id = `stepper-tab-${step}`;
	const panelId = `stepper-panel-${step}`;
	const btnRef = useRef(null);
	useEffect(() => {
		if (btnRef.current) registerTrigger(btnRef.current);
	}, [btnRef.current]);
	const myIdx = useMemo(() => triggerNodes.findIndex((n) => n === btnRef.current), [triggerNodes, btnRef.current]);
	const handleKeyDown = (e) => {
		switch (e.key) {
			case "ArrowRight":
			case "ArrowDown":
				e.preventDefault();
				if (myIdx !== -1 && focusNext) focusNext(myIdx);
				break;
			case "ArrowLeft":
			case "ArrowUp":
				e.preventDefault();
				if (myIdx !== -1 && focusPrev) focusPrev(myIdx);
				break;
			case "Home":
				e.preventDefault();
				if (focusFirst) focusFirst();
				break;
			case "End":
				e.preventDefault();
				if (focusLast) focusLast();
				break;
			case "Enter":
			case " ":
				e.preventDefault();
				setActiveStep(step);
		}
	};
	const defaultProps = {
		role: "tab",
		id,
		"aria-selected": isSelected,
		"aria-controls": panelId,
		tabIndex: typeof tabIndex === "number" ? tabIndex : isSelected ? 0 : -1,
		"data-slot": "stepper-trigger",
		"data-state": state,
		"data-loading": isLoading,
		className: cn("focus-visible:border-ring focus-visible:ring-ring/50 inline-flex cursor-pointer items-center outline-none focus-visible:z-10 focus-visible:ring-3 disabled:pointer-events-none disabled:opacity-60", "gap-2.5 rounded-full", className),
		onClick: () => setActiveStep(step),
		onKeyDown: handleKeyDown,
		disabled: isDisabled,
		children
	};
	return useRender({
		defaultTagName: "button",
		render,
		ref: btnRef,
		props: mergeProps(defaultProps, props)
	});
}
function StepperIndicator({ children, className }) {
	const { state, isLoading } = useStepItem();
	const { indicators } = useStepper();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "stepper-indicator",
		"data-state": state,
		className: cn("border-background bg-accent text-accent-foreground data-[state=completed]:bg-primary data-[state=completed]:text-primary-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground relative flex size-6 shrink-0 items-center justify-center overflow-hidden", "rounded-full text-xs", className),
		children: /* @__PURE__ */ jsx("div", {
			className: "absolute",
			children: indicators && (isLoading && indicators.loading || state === "completed" && indicators.completed || state === "active" && indicators.active || state === "inactive" && indicators.inactive) ? isLoading && indicators.loading || state === "completed" && indicators.completed || state === "active" && indicators.active || state === "inactive" && indicators.inactive : children
		})
	});
}
function StepperSeparator({ className }) {
	const { state } = useStepItem();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "stepper-separator",
		"data-state": state,
		className: cn("bg-muted rounded-sm m-0.5 group-data-[orientation=horizontal]/stepper-nav:h-0.5 group-data-[orientation=horizontal]/stepper-nav:flex-1 group-data-[orientation=vertical]/stepper-nav:h-12 group-data-[orientation=vertical]/stepper-nav:w-0.5", className)
	});
}
function StepperNav({ children, className }) {
	const { activeStep, orientation } = useStepper();
	return /* @__PURE__ */ jsx("nav", {
		"data-slot": "stepper-nav",
		"data-state": activeStep,
		"data-orientation": orientation,
		className: cn("group/stepper-nav inline-flex data-[orientation=horizontal]:w-full data-[orientation=horizontal]:flex-row data-[orientation=vertical]:flex-col", className),
		children
	});
}
function StepperPanel({ children, className }) {
	const { activeStep } = useStepper();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "stepper-panel",
		"data-state": activeStep,
		className: cn("w-full", className),
		children
	});
}
function StepperContent({ value, forceMount, children, className }) {
	const { activeStep } = useStepper();
	const isActive = value === activeStep;
	if (!forceMount && !isActive) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "stepper-content",
		"data-state": activeStep,
		className: cn("w-full", className, !isActive && forceMount && "hidden"),
		hidden: !isActive && forceMount,
		children
	});
}
// resources/js/components/tools/tool-feedback-card.tsx
var ratings = [
	1,
	2,
	3,
	4,
	5
];
function ToolFeedbackCard({ toolId }) {
	const form = useForm({
		tool: toolId,
		rating: 0,
		comment: "",
		website: ""
	});
	const [submitted, setSubmitted] = useState(false);
	const submit = (event) => {
		event.preventDefault();
		if (!form.data.rating) return;
		form.post("/tool-feedback", {
			preserveScroll: true,
			onSuccess: () => {
				track("tool_feedback_submitted", {
					tool: toolId,
					rating: String(form.data.rating),
					has_comment: form.data.comment.trim() === "" ? "no" : "yes"
				});
				setSubmitted(true);
			}
		});
	};
	if (submitted) return /* @__PURE__ */ jsxs("section", {
		"data-tool-feedback": true,
		className: "rounded-xl border bg-white p-4 sm:p-5",
		children: [/* @__PURE__ */ jsxs("p", {
			role: "status",
			className: "flex items-center gap-2 font-semibold text-emerald-700",
			children: [/* @__PURE__ */ jsx(Star, {
				"aria-hidden": "true",
				size: 17,
				className: "fill-current"
			}), "Thanks for the feedback."]
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-1 text-sm text-slate-600",
			children: "It helps us decide what to improve next."
		})]
	});
	return /* @__PURE__ */ jsxs("section", {
		"data-tool-feedback": true,
		"aria-labelledby": "tool-feedback-heading",
		className: "rounded-xl border bg-white p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsx("h2", {
				id: "tool-feedback-heading",
				className: "font-semibold text-brand-heading",
				children: "How was your experience?"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm text-slate-600",
				children: "Your feedback helps us improve. Rate us and optionally leave a comment."
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: submit,
				className: "mt-4",
				children: [
					/* @__PURE__ */ jsxs("fieldset", {
						disabled: form.processing,
						children: [
							/* @__PURE__ */ jsx("legend", {
								className: "sr-only",
								children: "Rating"
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-1",
								children: [ratings.map((value) => {
									const active = form.data.rating >= value;
									return /* @__PURE__ */ jsx("button", {
										type: "button",
										"aria-label": `Rate ${value} out of 5`,
										"aria-pressed": form.data.rating === value,
										onClick: () => form.setData("rating", value),
										className: "rounded-md p-1 transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
										children: /* @__PURE__ */ jsx(Star, {
											"aria-hidden": "true",
											size: 26,
											className: cn("transition-colors", active ? "fill-brand-accent text-brand-accent" : "text-slate-300")
										})
									}, value);
								}), /* @__PURE__ */ jsxs("span", {
									className: "ml-2 text-sm font-medium text-slate-500",
									"aria-live": "polite",
									children: [form.data.rating, " / 5 stars"]
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "mt-3",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "tool-feedback-comment",
									className: "sr-only",
									children: "Comment"
								}), /* @__PURE__ */ jsx(Textarea, {
									id: "tool-feedback-comment",
									value: form.data.comment,
									onChange: (event) => form.setData("comment", event.target.value),
									maxLength: 1e3,
									rows: 3,
									placeholder: "Share your thoughts (optional)"
								})]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "hidden",
						"aria-hidden": "true",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "tool-feedback-website",
							children: "Website"
						}), /* @__PURE__ */ jsx("input", {
							id: "tool-feedback-website",
							name: "website",
							type: "text",
							tabIndex: -1,
							autoComplete: "off",
							value: form.data.website,
							onChange: (event) => form.setData("website", event.target.value)
						})]
					}),
					form.errors.rating && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "mt-2 text-sm font-medium text-red-700",
						children: form.errors.rating
					}),
					form.errors.tool && /* @__PURE__ */ jsx("p", {
						role: "alert",
						className: "mt-2 text-sm font-medium text-red-700",
						children: form.errors.tool
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "text-xs leading-5 text-slate-500",
							children: [
								"Comments are stored to improve the tools. ",
								/* @__PURE__ */ jsx(Link, {
									href: "/pages/privacy-policy",
									className: "font-semibold text-brand-ink underline underline-offset-2",
									children: "Privacy policy"
								}),
								"."
							]
						}), /* @__PURE__ */ jsxs(Button, {
							type: "submit",
							disabled: !form.data.rating || form.processing,
							className: "shrink-0",
							children: [/* @__PURE__ */ jsx(Send, {
								"aria-hidden": "true",
								size: 15
							}), form.processing ? "Sending…" : "Submit feedback"]
						})]
					})
				]
			})
		]
	});
}
// resources/js/components/tools/tool-share-card.tsx
var targets = [
	{
		label: "Facebook",
		href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
		path: "M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"
	},
	{
		label: "X",
		href: (url) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent("Free PDF tools from Benchly Labs")}`,
		path: "M18.9 2H22l-6.77 7.74L23.2 22h-6.23l-4.88-6.38L6.5 22H3.38l7.24-8.28L1.2 2h6.39l4.41 5.83L18.9 2zm-1.09 18h1.73L6.28 3.9H4.42L17.81 20z"
	},
	{
		label: "LinkedIn",
		href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
		path: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm7 0h3.83v1.64h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V21h-4v-5.5c0-1.31-.02-3-1.83-3-1.83 0-2.11 1.43-2.11 2.9V21h-4V9z"
	}
];
function ToolShareCard() {
	const [url, setUrl] = useState("");
	useEffect(() => {
		setUrl(window.location.href);
	}, []);
	return /* @__PURE__ */ jsxs("section", {
		"data-tool-share": true,
		"aria-labelledby": "tool-share-heading",
		className: "rounded-xl border bg-white p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsxs("h2", {
				id: "tool-share-heading",
				className: "flex items-center gap-2 font-semibold text-brand-heading",
				children: [/* @__PURE__ */ jsx(HeartHandshake, {
					"aria-hidden": "true",
					size: 18,
					className: "text-brand-secondary"
				}), "Want to support us?"]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm leading-6 text-slate-600",
				children: "Let friends in on the secret and share your new favorite tool."
			}),
			/* @__PURE__ */ jsx("ul", {
				className: "mt-3 grid gap-2",
				children: targets.map((target) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", {
					href: target.href(url || "/"),
					target: "_blank",
					rel: "noopener noreferrer",
					className: "flex min-h-10 items-center justify-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: [/* @__PURE__ */ jsx("svg", {
						"aria-hidden": "true",
						viewBox: "0 0 24 24",
						className: "size-4 fill-current",
						children: /* @__PURE__ */ jsx("path", { d: target.path })
					}), target.label]
				}) }, target.label))
			})
		]
	});
}
// resources/js/components/tools/tool-result-workspace.tsx
function extensionOf(filename) {
	const parts = filename.split(".");
	const extension = parts.length > 1 ? parts.pop() : null;
	return extension ? extension.toUpperCase() : "FILE";
}
function savingsLabel(savedBytes, savedPercent) {
	if (savedBytes == null || savedPercent == null) return null;
	return `${Number.isInteger(savedPercent) ? String(savedPercent) : savedPercent.toFixed(1)}% · ${formatFileSize(savedBytes)} saved`;
}
function ToolResultWorkspace({ toolId, tone = "success", title, summary, filename, size, metrics = [], files = [], downloadUrl, downloadLabel = "Download file", downloadAllUrl, downloadAllLabel = "Download all", expiresAt, ttlMinutes, savedBytes, savedPercent, onDownload, actions, note }) {
	const success = tone === "success";
	const StatusIcon = success ? CheckCircle2 : AlertTriangle;
	const statusLabel = success ? "Complete" : "No reduction";
	const statusTone = success ? "text-emerald-700" : "text-amber-700";
	const primaryUrl = downloadAllUrl ?? downloadUrl;
	const resultFiles = files.length > 0 ? files : filename || size != null || downloadUrl ? [{
		id: "primary",
		filename: filename ?? "Your file",
		fileSize: size ?? null,
		downloadUrl: downloadUrl ?? downloadAllUrl ?? ""
	}] : [];
	const savings = success ? savingsLabel(savedBytes, savedPercent) : null;
	const fileCount = resultFiles.length;
	return /* @__PURE__ */ jsx("div", {
		"data-tool-result": true,
		className: "mx-auto w-full max-w-5xl text-left",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "order-2 space-y-4 lg:order-1",
				children: [fileCount > 0 && /* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "tool-result-files-heading",
					className: "overflow-hidden rounded-xl border bg-white",
					children: [
						/* @__PURE__ */ jsxs("header", {
							className: "flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3",
							children: [/* @__PURE__ */ jsxs("h2", {
								id: "tool-result-files-heading",
								className: cn("inline-flex items-center gap-2 text-sm font-semibold", statusTone),
								children: [/* @__PURE__ */ jsx(StatusIcon, {
									"aria-hidden": "true",
									size: 17
								}), statusLabel]
							}), /* @__PURE__ */ jsxs("span", {
								className: "text-sm text-slate-500",
								children: [
									fileCount,
									" ",
									fileCount === 1 ? "file" : "files"
								]
							})]
						}),
						/* @__PURE__ */ jsx("ul", {
							className: "divide-y",
							children: resultFiles.map((file) => /* @__PURE__ */ jsxs("li", {
								className: "flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap",
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand-ink",
										children: /* @__PURE__ */ jsx(FileText, {
											"aria-hidden": "true",
											size: 20
										})
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ jsx("p", {
											className: "truncate font-semibold text-brand-strong",
											title: file.filename,
											children: file.filename
										}), /* @__PURE__ */ jsxs("p", {
											className: "mt-0.5 text-xs text-slate-500",
											children: [extensionOf(file.filename), file.meta ? ` · ${file.meta}` : ""]
										})]
									}),
									savings && /* @__PURE__ */ jsxs("span", {
										className: "whitespace-nowrap text-xs font-semibold text-emerald-700",
										children: ["-", savings]
									}),
									file.fileSize != null && /* @__PURE__ */ jsx("span", {
										className: "whitespace-nowrap text-sm text-slate-500",
										children: formatFileSize(file.fileSize)
									}),
									/* @__PURE__ */ jsxs("span", {
										className: cn("inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold", statusTone),
										children: [/* @__PURE__ */ jsx("span", {
											className: cn("size-1.5 rounded-full", success ? "bg-emerald-600" : "bg-amber-600"),
											"aria-hidden": "true"
										}), statusLabel]
									}),
									file.downloadUrl && /* @__PURE__ */ jsx("a", {
										href: file.downloadUrl,
										className: "rounded-sm text-sm font-semibold text-brand-ink underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
										children: "Download"
									})
								]
							}, file.id))
						}),
						/* @__PURE__ */ jsxs("footer", {
							className: "border-t px-4 py-2 text-xs text-slate-500",
							children: [
								fileCount,
								" ",
								fileCount === 1 ? "file" : "files",
								" · Private links expire automatically"
							]
						})
					]
				}), /* @__PURE__ */ jsx(ToolFeedbackCard, { toolId })]
			}), /* @__PURE__ */ jsxs("aside", {
				className: "order-1 space-y-4 lg:order-2",
				children: [/* @__PURE__ */ jsxs("section", {
					"aria-labelledby": "tool-result-download-heading",
					className: "rounded-xl border bg-white p-4 sm:p-5",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: cn("inline-flex items-center gap-2 text-sm font-semibold", statusTone),
							children: [/* @__PURE__ */ jsx(StatusIcon, {
								"aria-hidden": "true",
								size: 16
							}), success ? "Ready to download" : "No reduction"]
						}),
						/* @__PURE__ */ jsx("h2", {
							id: "tool-result-download-heading",
							"data-result-heading": true,
							tabIndex: -1,
							className: "mt-1 text-xl font-bold tracking-tight text-brand-heading outline-none",
							children: title
						}),
						summary && /* @__PURE__ */ jsx("p", {
							className: "mt-1 text-sm leading-6 text-slate-500",
							children: summary
						}),
						primaryUrl && /* @__PURE__ */ jsxs("a", {
							href: primaryUrl,
							"data-result-primary": true,
							onClick: onDownload,
							className: "mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
							children: [/* @__PURE__ */ jsx(Download, {
								"aria-hidden": "true",
								size: 17
							}), downloadAllUrl ? downloadAllLabel : downloadLabel]
						}),
						actions && /* @__PURE__ */ jsx("div", {
							className: "mt-4",
							children: actions
						}),
						metrics.length > 0 && /* @__PURE__ */ jsx("dl", {
							className: "mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-sm",
							children: metrics.map((metric) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
								className: "text-xs font-medium text-slate-500",
								children: metric.label
							}), /* @__PURE__ */ jsx("dd", {
								className: "font-semibold text-brand-strong",
								children: metric.value
							})] }, metric.label))
						}),
						expiresAt && /* @__PURE__ */ jsxs("p", {
							className: "mt-4 text-xs leading-5 text-slate-500",
							children: ["Private link · expires ", new Date(expiresAt).toLocaleString()]
						}),
						note && /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-xs leading-5 text-slate-500",
							children: note
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "mt-3 text-xs leading-5 text-slate-400",
							children: [
								"Private link · files are deleted after ",
								ttlMinutes,
								" minutes."
							]
						})
					]
				}), /* @__PURE__ */ jsx(ToolShareCard, {})]
			})]
		})
	});
}
// resources/js/components/ui/progress.tsx
function Progress({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(Progress$1.Root, {
		className: cn("grid gap-2", className),
		...props,
		children: [children && /* @__PURE__ */ jsx("div", {
			className: "flex items-center justify-between gap-2",
			children
		}), /* @__PURE__ */ jsx(Progress$1.Track, {
			className: "relative h-2 w-full overflow-hidden rounded-full bg-slate-200",
			children: /* @__PURE__ */ jsx(Progress$1.Indicator, { className: "h-full rounded-full bg-brand-secondary transition-[width] duration-300 ease-out" })
		})]
	});
}
function ProgressLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Label, {
		className: cn("text-sm font-medium text-slate-700", className),
		...props
	});
}
function ProgressValue({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Value, {
		className: cn("text-sm font-semibold tabular-nums text-slate-600", className),
		...props,
		children: children ?? ((_formatted, value) => `${Math.round(value ?? 0)}%`)
	});
}
Progress$1.Track;
Progress$1.Indicator;
// resources/js/components/tools/tool-progress-panel.tsx
/**
* Inline processing and result panel. It replaces the upload/settings stage in
* the workbench column instead of opening a modal, so the surrounding page and
* its advertisement placements stay visible and scrollable during processing.
*/
function ToolProgressPanel({ open, toolId, label, steps = [], stage, progress, summary, result, errors, ttlMinutes, onClose, onDownload, actions, showSteps = true, readyTitle = "Your file is ready", errorTitle = "The file could not be processed" }) {
	const panel = useRef(null);
	const backButton = useRef(null);
	const processing = stage === "uploading" || stage === "processing";
	const ready = Boolean(result);
	const hasError = errors.length > 0 && !ready && !processing;
	const uploadComplete = ready || hasError || stage === "processing" || (progress ?? 0) >= 100;
	const processStep = Math.max(2, steps.length - 1);
	const processActive = !ready && !hasError && uploadComplete;
	const currentStep = ready ? steps.length : hasError || processActive ? processStep : 1;
	useEffect(() => {
		if (!open) return;
		panel.current?.scrollIntoView({
			behavior: "smooth",
			block: "center"
		});
	}, [open]);
	useEffect(() => {
		if (!open) return;
		if (ready) (panel.current?.querySelector("[data-tool-result] [data-result-heading]"))?.focus();
		else if (hasError) backButton.current?.focus();
	}, [
		hasError,
		open,
		ready
	]);
	if (!open) return null;
	return /* @__PURE__ */ jsx("section", {
		ref: panel,
		"data-tool-progress": true,
		"aria-live": "polite",
		className: cn("mx-auto w-full", ready ? "max-w-5xl" : "max-w-2xl rounded-xl border bg-white p-5 sm:p-6"),
		children: ready && result ? /* @__PURE__ */ jsx(ToolResultWorkspace, {
			toolId,
			tone: result.tone,
			title: result.title ?? readyTitle,
			summary: result.summary ?? summary,
			filename: result.filename,
			size: result.size,
			metrics: result.metrics,
			files: result.files,
			downloadUrl: result.downloadUrl,
			downloadLabel: result.downloadLabel,
			downloadAllUrl: result.downloadAllUrl,
			downloadAllLabel: result.downloadAllLabel,
			expiresAt: result.expiresAt,
			originalSize: result.originalSize,
			resultSize: result.resultSize,
			savedBytes: result.savedBytes,
			savedPercent: result.savedPercent,
			ttlMinutes,
			onDownload,
			actions,
			note: result.note
		}) : /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-[11px] font-bold uppercase tracking-wide text-brand-ink",
				children: hasError ? "Needs attention" : label
			}),
			/* @__PURE__ */ jsx("h2", {
				className: "mt-1 text-xl font-bold tracking-tight text-brand-heading",
				children: hasError ? errorTitle : label
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-1 text-sm leading-6 text-slate-500",
				children: summary
			}),
			showSteps && steps.length > 0 && /* @__PURE__ */ jsxs(Stepper, {
				className: "mt-5",
				value: currentStep,
				indicators: {
					completed: /* @__PURE__ */ jsx(CheckIcon, {
						"aria-hidden": "true",
						className: "size-3.5"
					}),
					loading: /* @__PURE__ */ jsx(LoaderCircleIcon, {
						"aria-hidden": "true",
						className: "size-3.5 animate-spin"
					}),
					active: hasError ? /* @__PURE__ */ jsx(AlertTriangle, {
						"aria-hidden": "true",
						className: "size-3.5"
					}) : void 0
				},
				children: [/* @__PURE__ */ jsx(StepperNav, {
					className: "mb-4",
					children: steps.map((step, index) => {
						const stepNumber = index + 1;
						const isProcessStep = stepNumber === processStep;
						return /* @__PURE__ */ jsxs(StepperItem, {
							step: stepNumber,
							completed: ready || (isProcessStep ? false : stepNumber < processStep && uploadComplete),
							loading: !ready && !hasError && (stepNumber === 1 && stage === "uploading" && !uploadComplete || isProcessStep && processActive),
							children: [/* @__PURE__ */ jsx(StepperTrigger, {
								"aria-label": step.title,
								disabled: stepNumber > currentStep,
								className: "rounded-full",
								children: /* @__PURE__ */ jsx(StepperIndicator, {
									className: cn("size-5 border-2", "data-[state=active]:border-brand-secondary data-[state=active]:bg-brand-secondary data-[state=active]:text-white", "data-[state=completed]:border-emerald-600 data-[state=completed]:bg-emerald-600 data-[state=completed]:text-white", "data-[state=inactive]:border-slate-300 data-[state=inactive]:bg-white", hasError && stepNumber === currentStep && "data-[state=active]:border-red-600 data-[state=active]:bg-red-600"),
									children: /* @__PURE__ */ jsx("span", { className: "hidden size-1.5 rounded-full bg-white group-data-[state=active]/step:block" })
								})
							}), index < steps.length - 1 && /* @__PURE__ */ jsx(StepperSeparator, { className: "bg-slate-200 group-data-[state=completed]/step:bg-emerald-600" })]
						}, `${step.title}-${stepNumber}`);
					})
				}), /* @__PURE__ */ jsxs(StepperPanel, {
					className: "rounded-lg border bg-slate-50/70 p-3 text-sm text-slate-600",
					children: [
						/* @__PURE__ */ jsx(StepperContent, {
							value: 1,
							children: uploadComplete ? /* @__PURE__ */ jsx("p", { children: "Upload complete. Preparing the file…" }) : /* @__PURE__ */ jsxs(Progress, {
								value: progress ?? 0,
								className: "w-full",
								children: [/* @__PURE__ */ jsx(ProgressLabel, { children: "Upload progress" }), /* @__PURE__ */ jsx(ProgressValue, {})]
							})
						}),
						steps.slice(1, -1).map((step, index) => {
							const value = index + 2;
							return /* @__PURE__ */ jsx(StepperContent, {
								value,
								children: hasError && value === processStep ? /* @__PURE__ */ jsx("p", {
									className: "text-red-700",
									children: "The file could not be processed."
								}) : ready ? /* @__PURE__ */ jsxs("p", { children: [step.title, " complete."] }) : /* @__PURE__ */ jsxs("p", {
									role: "status",
									className: "flex items-center gap-2 font-medium text-slate-600",
									children: [
										/* @__PURE__ */ jsx(LoaderCircleIcon, {
											"aria-hidden": "true",
											size: 15,
											className: "animate-spin text-brand-secondary"
										}),
										step.title,
										"…"
									]
								})
							}, `${step.title}-content`);
						}),
						/* @__PURE__ */ jsx(StepperContent, {
							value: steps.length,
							children: /* @__PURE__ */ jsx("p", { children: "All steps complete. Your file is ready." })
						})
					]
				})]
			}),
			!ready && !hasError && /* @__PURE__ */ jsx("p", {
				className: "mt-3 text-center text-xs text-slate-400",
				children: "Keep this page open while the file finishes processing."
			}),
			hasError && /* @__PURE__ */ jsxs("div", {
				role: "alert",
				className: "mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "font-semibold",
					children: [errorTitle, "."]
				}), /* @__PURE__ */ jsx("ul", {
					className: "mt-1 list-disc space-y-1 pl-5",
					children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
				})]
			}),
			hasError && /* @__PURE__ */ jsx("button", {
				ref: backButton,
				type: "button",
				onClick: onClose,
				className: "mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg border bg-white px-5 font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
				children: "Back to the file"
			})
		] })
	});
}
// resources/js/components/tools/tool-toolbar.tsx
function ToolToolbar({ children, className, scroll = true }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex w-full items-center gap-1.5", scroll ? "overflow-x-auto" : "overflow-visible", className),
		children
	});
}
var ToolToolbarButton = forwardRef(({ icon, children, className, type = "button", ...props }, ref) => /* @__PURE__ */ jsxs("button", {
	ref,
	type,
	className: cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40", className),
	...props,
	children: [icon, children]
}));
ToolToolbarButton.displayName = "ToolToolbarButton";
function ToolToolbarStat({ children, className }) {
	return /* @__PURE__ */ jsx("p", {
		className: cn("ml-auto shrink-0 whitespace-nowrap rounded-full bg-(--surface)/70 px-3 py-1.5 text-sm font-medium text-slate-500", className),
		children
	});
}
function ToolToolbarDivider() {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: "mx-1 h-6 w-px shrink-0 bg-slate-300"
	});
}
function ToolSegmentedControl({ label, value, options, onChange }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"aria-label": label,
		className: "inline-flex shrink-0 items-center rounded-full border bg-white p-0.5",
		children: options.map((option) => {
			const active = option.value === value;
			return /* @__PURE__ */ jsxs("button", {
				type: "button",
				"aria-pressed": active,
				disabled: option.disabled,
				onClick: () => onChange(option.value),
				className: cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40", active ? "bg-(--background) text-brand-strong" : "text-slate-500 hover:text-brand-secondary"),
				children: [option.icon, option.label]
			}, option.value);
		})
	});
}
// resources/js/components/tools/privacy-notice.tsx
/**
* Single source of truth for the temporary-storage policy shown on every tool
* page. Tool pages must not repeat this copy inside the canvas or result cards.
*/
function PrivacyNotice({ ttlMinutes, note }) {
	return /* @__PURE__ */ jsxs("p", {
		className: "flex items-start justify-center gap-2 text-sm text-emerald-700",
		children: [/* @__PURE__ */ jsx(LockKeyhole, {
			"aria-hidden": "true",
			className: "mt-0.5 shrink-0",
			size: 15
		}), /* @__PURE__ */ jsxs("span", { children: [
			"Private temporary storage · files are automatically deleted after ",
			ttlMinutes,
			" minutes.",
			note && /* @__PURE__ */ jsxs(Fragment, { children: [" ", note] })
		] })]
	});
}
// resources/js/components/tools/tool-workbench.tsx
function ToolWorkbench({ title, description, ads, actions, toolbar, privacyTtlMinutes, privacyNote, related, supporting, showResultAd = true, toolbarScroll = true, children }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("header", {
		className: "sticky top-0 z-30",
		children: [/* @__PURE__ */ jsx("div", {
			className: "border-b bg-white",
			children: /* @__PURE__ */ jsx(SiteContainer, { children: /* @__PURE__ */ jsxs("div", {
				className: "grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:h-16",
				children: [
					/* @__PURE__ */ jsxs(Link, {
						href: "/",
						"aria-label": "Benchly Labs home",
						className: "shrink-0 justify-self-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-secondary",
						children: [/* @__PURE__ */ jsx("img", {
							src: "/brand/benchly-labs-logo.png",
							alt: "Benchly Labs",
							className: "h-6 w-auto dark:hidden sm:h-7"
						}), /* @__PURE__ */ jsx("img", {
							src: "/brand/benchly-labs-logo-light.png",
							alt: "Benchly Labs",
							className: "hidden h-6 w-auto dark:block sm:h-7"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "min-w-0 text-center",
						children: [/* @__PURE__ */ jsx("h1", {
							className: "truncate text-sm font-semibold text-brand-heading sm:text-base",
							children: title
						}), /* @__PURE__ */ jsx("p", {
							className: "sr-only",
							children: description
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "justify-self-end",
						children: actions
					})
				]
			}) })
		}), toolbar && /* @__PURE__ */ jsx("div", {
			className: "border-b bg-(--background)",
			children: /* @__PURE__ */ jsx(SiteContainer, {
				className: "py-1.5",
				children: /* @__PURE__ */ jsx(ToolToolbar, {
					scroll: toolbarScroll,
					children: toolbar
				})
			})
		})]
	}), /* @__PURE__ */ jsxs("main", { children: [
		/* @__PURE__ */ jsx(SiteContainer, { children: /* @__PURE__ */ jsx(AdSlot, {
			placement: "tool-top",
			config: ads
		}) }),
		/* @__PURE__ */ jsx("div", {
			className: "bg-(--background)",
			children: /* @__PURE__ */ jsx(SiteContainer, {
				className: "py-6 sm:py-8",
				children
			})
		}),
		/* @__PURE__ */ jsxs(SiteContainer, {
			className: "pb-10",
			children: [
				showResultAd && /* @__PURE__ */ jsx(AdSlot, {
					placement: "tool-result",
					config: ads
				}),
				/* @__PURE__ */ jsx("div", {
					className: "mt-5",
					children: /* @__PURE__ */ jsx(PrivacyNotice, {
						ttlMinutes: privacyTtlMinutes,
						note: privacyNote
					})
				}),
				supporting && /* @__PURE__ */ jsx("section", {
					className: "mt-10",
					children: supporting
				}),
				related && /* @__PURE__ */ jsx("section", {
					className: "mt-10",
					children: related
				})
			]
		})
	] })] });
}
export { FloatingInterstitial as _, ToolToolbarStat as a, ProgressLabel as c, ToolHowTo as d, ToolLimits as f, FileWorkflowActions as g, ToolWhatItDoes as h, ToolToolbarDivider as i, ProgressValue as l, ToolUses as m, ToolSegmentedControl as n, ToolProgressPanel as o, ToolSupportingShell as p, ToolToolbarButton as r, Progress as s, ToolWorkbench as t, ToolFaq as u };
