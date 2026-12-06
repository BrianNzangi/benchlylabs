import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { $t as Receipt, En as Undo2, F as Columns2, Fn as ZoomOut, Ft as Maximize2, Gt as PanelRight, Ht as MousePointer2, I as Copy, Jt as Pin, Nn as X, Nt as Magnet, O as ChevronUp, Pn as ZoomIn, Pt as Mail, St as LayoutTemplate, T as ChevronDown, Tn as Type, Tt as ListChecks, U as File, Vt as MoreHorizontal, Xt as Plus, Y as FileText, Yt as PinOff, _ as Calendar, a as ArrowDown, at as Heading1, en as Redo2, gt as Italic, j as Clock, k as Circle, l as ArrowUp, lt as Highlighter, mn as Square, mt as ImagePlus, nn as RotateCcw, p as Bold, qt as PencilLine, wn as Trash2, x as Check, z as Download, zt as Minus } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, c as ProgressLabel, g as FileWorkflowActions, l as ProgressValue, o as ToolProgressPanel, r as ToolToolbarButton, s as Progress, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
// resources/js/components/tools/pdf/create-pdf-element.tsx
var FONT_FAMILY = "Helvetica, Arial, sans-serif";
function CreatePdfElementView({ element, scale, imageUrl, editing = false, onTextChange, onTextFocus, onTextBlur }) {
	const style = {
		position: "absolute",
		left: element.x * scale,
		top: element.y * scale,
		width: element.width * scale,
		height: element.height * scale,
		opacity: element.opacity
	};
	if ([
		"text",
		"date",
		"time"
	].includes(element.type)) {
		const textStyle = {
			width: "100%",
			height: "100%",
			fontFamily: FONT_FAMILY,
			fontSize: `${(element.fontSize ?? 14) * scale}px`,
			lineHeight: element.lineHeight ?? 1.3,
			fontWeight: element.bold ? 700 : 400,
			fontStyle: element.italic ? "italic" : "normal",
			color: element.color ?? "#111827",
			textAlign: element.align ?? "left",
			whiteSpace: "pre-wrap",
			overflow: "hidden",
			overflowWrap: "anywhere",
			padding: 0,
			margin: 0,
			background: "transparent",
			border: "none",
			outline: "none",
			resize: "none",
			display: "block"
		};
		return /* @__PURE__ */ jsx("div", {
			style,
			"data-element-type": element.type,
			children: editing ? /* @__PURE__ */ jsx("textarea", {
				"aria-label": "Edit text",
				autoFocus: true,
				value: element.text ?? "",
				style: textStyle,
				onFocus: (event) => {
					event.currentTarget.select();
					onTextFocus?.();
				},
				onChange: (event) => onTextChange?.(event.target.value),
				onBlur: onTextBlur,
				onPointerDown: (event) => event.stopPropagation()
			}) : /* @__PURE__ */ jsx("div", {
				style: textStyle,
				children: element.text
			})
		});
	}
	if (element.type === "image") return /* @__PURE__ */ jsx("div", {
		style,
		"data-element-type": "image",
		children: imageUrl ? /* @__PURE__ */ jsx("img", {
			src: imageUrl,
			alt: "",
			draggable: false,
			className: "h-full w-full select-none",
			style: { objectFit: "fill" }
		}) : /* @__PURE__ */ jsx("div", {
			className: "grid h-full w-full place-items-center bg-slate-100 text-[10px] font-semibold text-slate-500",
			children: "Image"
		})
	});
	if (element.type === "line") return /* @__PURE__ */ jsx("div", {
		style,
		"data-element-type": "line",
		children: /* @__PURE__ */ jsx("svg", {
			width: "100%",
			height: "100%",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsx("line", {
				x1: "0",
				y1: "0",
				x2: "100%",
				y2: "100%",
				stroke: element.stroke ?? "#111827",
				strokeWidth: (element.strokeWidth ?? 2) * scale,
				strokeLinecap: "round"
			})
		})
	});
	if (element.type === "check") return /* @__PURE__ */ jsx("div", {
		style,
		"data-element-type": "check",
		children: /* @__PURE__ */ jsx("svg", {
			width: "100%",
			height: "100%",
			viewBox: "0 0 100 100",
			preserveAspectRatio: "none",
			"aria-hidden": "true",
			children: /* @__PURE__ */ jsx("polyline", {
				points: "18,55 40,80 82,25",
				fill: "none",
				stroke: element.stroke ?? "#16a34a",
				strokeWidth: (element.strokeWidth ?? 3) * scale,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				vectorEffect: "non-scaling-stroke"
			})
		})
	});
	const fill = element.fill && element.fill !== "none" ? element.fill : "transparent";
	const stroke = element.stroke && element.stroke !== "none" ? element.stroke : "transparent";
	return /* @__PURE__ */ jsx("div", {
		style: {
			...style,
			background: fill,
			border: `${(element.strokeWidth ?? 2) * scale}px solid ${stroke}`,
			borderRadius: element.type === "ellipse" ? "9999px" : void 0
		},
		"data-element-type": element.type
	});
}
// resources/js/components/tools/pdf/create-pdf-ruler.tsx
var STEP = 18;
function CreatePdfRuler({ orientation, length, scale }) {
	const horizontal = orientation === "horizontal";
	const ticks = Array.from({ length: Math.floor(length / STEP) + 1 }, (_, index) => index);
	const center = length / 2 * scale;
	return /* @__PURE__ */ jsxs("div", {
		"aria-hidden": "true",
		"data-ruler": orientation,
		className: `relative select-none bg-slate-50 ${horizontal ? "h-5 border-b" : "w-5 border-r"} border-slate-200`,
		style: horizontal ? { width: length * scale } : { height: length * scale },
		children: [
			ticks.map((index) => {
				const position = index * STEP * scale;
				const major = index % 4 === 0;
				return /* @__PURE__ */ jsx("span", {
					className: `absolute bg-slate-400 ${horizontal ? "bottom-0 w-px" : "right-0 h-px"}`,
					style: horizontal ? {
						left: position,
						height: major ? 9 : 4
					} : {
						top: position,
						width: major ? 9 : 4
					}
				}, `tick-${index}`);
			}),
			ticks.filter((index) => index % (scale < .55 ? 8 : 4) === 0).map((index) => {
				const position = index * STEP * scale;
				const label = `${index / 4}"`;
				return /* @__PURE__ */ jsx("span", {
					className: `absolute text-[8px] font-medium leading-none text-slate-400 ${horizontal ? "top-0.5" : "left-0.5"}`,
					style: horizontal ? { left: position + 2 } : { top: position + 1 },
					children: label
				}, `label-${index}`);
			}),
			/* @__PURE__ */ jsx("span", {
				className: `absolute bg-brand-secondary/60 ${horizontal ? "bottom-0 w-px" : "right-0 h-px"}`,
				style: horizontal ? {
					left: center,
					height: 9
				} : {
					top: center,
					width: 9
				}
			}),
			/* @__PURE__ */ jsx("span", {
				className: `absolute text-[8px] font-bold uppercase tracking-wide text-slate-400 ${horizontal ? "right-1 top-0.5" : "bottom-1 left-0.5"}`,
				children: "in"
			})
		]
	});
}
// resources/js/components/tools/pdf/create-pdf-canvas.tsx
var SNAP_THRESHOLD = 4;
function snapAxis(start, size, targets) {
	const edges = [
		start,
		start + size / 2,
		start + size
	];
	let best = null;
	for (const target of targets) for (const edge of edges) {
		const delta = target - edge;
		if (Math.abs(delta) <= SNAP_THRESHOLD && (best === null || Math.abs(delta) < Math.abs(best.delta))) best = {
			delta,
			target
		};
	}
	return best === null ? {
		position: start,
		guide: null
	} : {
		position: start + best.delta,
		guide: best.target
	};
}
var HANDLES = [
	{
		direction: "nw",
		className: "-top-1 -left-1 cursor-nwse-resize"
	},
	{
		direction: "n",
		className: "-top-1 left-1/2 -translate-x-1/2 cursor-ns-resize"
	},
	{
		direction: "ne",
		className: "-top-1 -right-1 cursor-nesw-resize"
	},
	{
		direction: "e",
		className: "top-1/2 -right-1 -translate-y-1/2 cursor-ew-resize"
	},
	{
		direction: "se",
		className: "-right-1 -bottom-1 cursor-nwse-resize"
	},
	{
		direction: "s",
		className: "-bottom-1 left-1/2 -translate-x-1/2 cursor-ns-resize"
	},
	{
		direction: "sw",
		className: "-bottom-1 -left-1 cursor-nesw-resize"
	},
	{
		direction: "w",
		className: "top-1/2 -left-1 -translate-y-1/2 cursor-ew-resize"
	}
];
function CreatePdfCanvas({ document, pageIndex, pageWidth, pageHeight, scale, selection, editingId, images, snapEnabled, onSelect, onBeginTransaction, onEndTransaction, onUpdate, onEdit, onEditingDone }) {
	const page = document.pages[pageIndex] ?? document.pages[0];
	const dragging = useRef(false);
	const [guides, setGuides] = useState({
		x: null,
		y: null
	});
	const startMove = (event, element) => {
		if (event.button !== 0 || dragging.current) return;
		event.preventDefault();
		event.stopPropagation();
		dragging.current = true;
		onSelect({
			pageIndex,
			elementId: element.id
		});
		onBeginTransaction();
		const startX = event.clientX;
		const startY = event.clientY;
		const others = page?.elements.filter((candidate) => candidate.id !== element.id) ?? [];
		const xTargets = [pageWidth / 2, ...others.flatMap((candidate) => [
			candidate.x,
			candidate.x + candidate.width / 2,
			candidate.x + candidate.width
		])];
		const yTargets = [pageHeight / 2, ...others.flatMap((candidate) => [
			candidate.y,
			candidate.y + candidate.height / 2,
			candidate.y + candidate.height
		])];
		const move = (moveEvent) => {
			const rawX = element.x + (moveEvent.clientX - startX) / scale;
			const rawY = element.y + (moveEvent.clientY - startY) / scale;
			const snappedX = snapEnabled ? snapAxis(rawX, element.width, xTargets) : {
				position: rawX,
				guide: null
			};
			const snappedY = snapEnabled ? snapAxis(rawY, element.height, yTargets) : {
				position: rawY,
				guide: null
			};
			setGuides({
				x: snappedX.guide,
				y: snappedY.guide
			});
			onUpdate(pageIndex, element.id, {
				x: snappedX.position,
				y: snappedY.position
			}, false);
		};
		const finish = () => {
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerup", finish);
			window.removeEventListener("pointercancel", finish);
			dragging.current = false;
			setGuides({
				x: null,
				y: null
			});
			onEndTransaction();
		};
		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", finish);
		window.addEventListener("pointercancel", finish);
	};
	const startResize = (event, element, direction) => {
		if (event.button !== 0 || dragging.current) return;
		event.preventDefault();
		event.stopPropagation();
		dragging.current = true;
		setGuides({
			x: null,
			y: null
		});
		onSelect({
			pageIndex,
			elementId: element.id
		});
		onBeginTransaction();
		const startX = event.clientX;
		const startY = event.clientY;
		const move = (moveEvent) => {
			const dx = (moveEvent.clientX - startX) / scale;
			const dy = (moveEvent.clientY - startY) / scale;
			let x = element.x;
			let y = element.y;
			let width = element.width;
			let height = element.height;
			if (direction.includes("e")) width = element.width + dx;
			if (direction.includes("s")) height = element.height + dy;
			if (direction.includes("w")) {
				width = element.width - dx;
				x = element.x + dx;
			}
			if (direction.includes("n")) {
				height = element.height - dy;
				y = element.y + dy;
			}
			const minimum = 12;
			if (width < minimum) {
				if (direction.includes("w")) x = element.x + element.width - minimum;
				width = minimum;
			}
			if (height < minimum) {
				if (direction.includes("n")) y = element.y + element.height - minimum;
				height = minimum;
			}
			width = Math.min(width, pageWidth);
			height = Math.min(height, pageHeight);
			x = Math.max(0, Math.min(x, pageWidth - width));
			y = Math.max(0, Math.min(y, pageHeight - height));
			onUpdate(pageIndex, element.id, {
				x,
				y,
				width,
				height
			}, false);
		};
		const finish = () => {
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerup", finish);
			window.removeEventListener("pointercancel", finish);
			dragging.current = false;
			setGuides({
				x: null,
				y: null
			});
			onEndTransaction();
		};
		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", finish);
		window.addEventListener("pointercancel", finish);
	};
	return /* @__PURE__ */ jsx("div", {
		className: "flex justify-center",
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative pl-5 pt-5",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "absolute left-5 top-0",
					children: /* @__PURE__ */ jsx(CreatePdfRuler, {
						orientation: "horizontal",
						length: pageWidth,
						scale
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "absolute left-0 top-5",
					children: /* @__PURE__ */ jsx(CreatePdfRuler, {
						orientation: "vertical",
						length: pageHeight,
						scale
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "absolute left-0 top-0 size-5 border-b border-r border-slate-200 bg-slate-100",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "relative shrink-0 bg-white",
					style: {
						width: pageWidth * scale,
						height: pageHeight * scale,
						touchAction: "none"
					},
					onPointerDown: (event) => {
						if (event.target === event.currentTarget) onSelect(null);
					},
					"aria-label": "Document page canvas",
					children: [
						page?.elements.length === 0 && /* @__PURE__ */ jsx("div", {
							className: "pointer-events-none absolute inset-0 grid place-items-center p-8 text-center",
							children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-semibold text-slate-500",
								children: "Your page is blank"
							}), /* @__PURE__ */ jsx("p", {
								className: "mt-1 text-xs text-slate-400",
								children: "Use the toolbar to add text, shapes, images or annotations."
							})] })
						}),
						page?.elements.map((element) => {
							const selected = selection?.pageIndex === pageIndex && selection.elementId === element.id;
							const editing = editingId === element.id;
							return /* @__PURE__ */ jsxs("div", {
								className: selected ? "absolute outline-2 outline-offset-1 outline-brand-secondary" : "absolute",
								style: {
									left: element.x * scale,
									top: element.y * scale,
									width: element.width * scale,
									height: element.height * scale,
									pointerEvents: "auto",
									cursor: editing ? "text" : "move",
									touchAction: editing ? "auto" : "none"
								},
								onPointerDown: (event) => {
									if (!editing) startMove(event, element);
								},
								onDoubleClick: (event) => {
									event.stopPropagation();
									if ([
										"text",
										"date",
										"time"
									].includes(element.type)) {
										onBeginTransaction();
										onEdit(element.id);
									}
								},
								children: [/* @__PURE__ */ jsx(CreatePdfElementView, {
									element: {
										...element,
										x: 0,
										y: 0
									},
									scale,
									imageUrl: element.type === "image" ? images[element.imageIndex ?? -1]?.url : void 0,
									editing,
									onTextChange: (text) => onUpdate(pageIndex, element.id, { text }, false),
									onTextBlur: onEditingDone
								}), selected && !editing && HANDLES.map((handle) => /* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": `Resize ${handle.direction}`,
									className: `absolute z-10 size-2.5 rounded-sm border border-brand-secondary bg-white ${handle.className}`,
									onPointerDown: (event) => startResize(event, element, handle.direction)
								}, handle.direction))]
							}, element.id);
						}),
						guides.x !== null && /* @__PURE__ */ jsx("div", {
							"data-guide": "vertical",
							className: "pointer-events-none absolute inset-y-0 w-px bg-brand-secondary/80",
							style: { left: guides.x * scale }
						}),
						guides.y !== null && /* @__PURE__ */ jsx("div", {
							"data-guide": "horizontal",
							className: "pointer-events-none absolute inset-x-0 h-px bg-brand-secondary/80",
							style: { top: guides.y * scale }
						})
					]
				})
			]
		})
	});
}
// resources/js/components/tools/pdf/create-pdf-inspector.tsx
function Field({ label, children }) {
	return /* @__PURE__ */ jsxs("label", {
		className: "block",
		children: [/* @__PURE__ */ jsx("span", {
			className: "mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500",
			children: label
		}), children]
	});
}
function ColorPalette({ label, value, colors, allowNone = false, onChange }) {
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
		className: "mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500",
		children: label
	}), /* @__PURE__ */ jsxs("div", {
		className: "flex flex-wrap gap-1.5",
		children: [allowNone && /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onChange("none"),
			"aria-pressed": value === "none",
			title: "No color",
			className: `grid size-6 place-items-center rounded-full border bg-white text-[10px] font-bold text-slate-500 ${value === "none" ? "ring-2 ring-brand-secondary ring-offset-1" : ""}`,
			children: "—"
		}), colors.map((color) => /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => onChange(color),
			"aria-pressed": value === color,
			"aria-label": `${label} ${color}`,
			title: color,
			className: `size-6 rounded-full border border-black/10 ${value === color ? "ring-2 ring-brand-secondary ring-offset-1" : ""}`,
			style: { backgroundColor: color }
		}, color))]
	})] });
}
function OpacityControl({ value, onChange }) {
	return /* @__PURE__ */ jsx(Field, {
		label: `Opacity ${Math.round(value * 100)}%`,
		children: /* @__PURE__ */ jsx("input", {
			type: "range",
			min: .05,
			max: 1,
			step: .05,
			value,
			onChange: (event) => onChange(Number(event.target.value)),
			className: "w-full accent-brand-secondary"
		})
	});
}
function CreatePdfInspector({ element, pageIndex, document, limits, onUpdate, onRemove, onLayer, onPageSize, onOrientation }) {
	return /* @__PURE__ */ jsxs("aside", {
		className: "h-fit rounded-xl border bg-white p-4 xl:sticky xl:top-24",
		"aria-label": "Element properties",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2 border-b pb-3",
			children: [/* @__PURE__ */ jsx(PanelRight, {
				"aria-hidden": "true",
				size: 16,
				className: "text-brand-secondary"
			}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
				className: "text-sm font-bold text-brand-heading",
				children: "Properties"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-xs text-slate-500",
				children: element ? "Selected element" : `Page ${pageIndex + 1} settings`
			})] })]
		}), !element ? /* @__PURE__ */ jsxs("div", {
			className: "mt-4 space-y-4",
			children: [
				/* @__PURE__ */ jsx(SelectField, {
					label: "Page size",
					value: document.pageSize,
					onValueChange: (value) => onPageSize(value),
					options: limits.pageSizes.map((size) => ({
						value: size.id,
						label: size.label
					}))
				}),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
					className: "mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500",
					children: "Orientation"
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-2 gap-2",
					children: ["portrait", "landscape"].map((orientation) => /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => onOrientation(orientation),
						"aria-pressed": document.orientation === orientation,
						className: `rounded-lg border px-3 py-2 text-sm font-semibold capitalize ${document.orientation === orientation ? "border-brand-secondary bg-brand-soft text-brand-ink" : "text-slate-600"}`,
						children: orientation
					}, orientation))
				})] }),
				/* @__PURE__ */ jsx("p", {
					className: "rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500",
					children: "Select an element on the page to edit its color, size, opacity and layer. Drag to move, use the handles to resize, and double-click text to edit it."
				})
			]
		}) : /* @__PURE__ */ jsxs("div", {
			className: "mt-4 space-y-4",
			children: [
				[
					"text",
					"date",
					"time"
				].includes(element.type) && /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx(SelectField, {
						label: "Font size",
						value: String(element.fontSize ?? 14),
						onValueChange: (value) => onUpdate({ fontSize: Number(value) }),
						options: limits.fontSizes.map((size) => ({
							value: String(size),
							label: `${size} pt`
						}))
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-2 gap-2",
						children: [/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onUpdate({ bold: !element.bold }),
							"aria-pressed": element.bold,
							className: `inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${element.bold ? "border-brand-secondary bg-brand-soft text-brand-ink" : "text-slate-600"}`,
							children: [/* @__PURE__ */ jsx(Bold, { size: 15 }), "Bold"]
						}), /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onUpdate({ italic: !element.italic }),
							"aria-pressed": element.italic,
							className: `inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${element.italic ? "border-brand-secondary bg-brand-soft text-brand-ink" : "text-slate-600"}`,
							children: [/* @__PURE__ */ jsx(Italic, { size: 15 }), "Italic"]
						})]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
						className: "mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-500",
						children: "Alignment"
					}), /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-3 gap-2",
						children: [
							"left",
							"center",
							"right"
						].map((align) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => onUpdate({ align }),
							"aria-pressed": element.align === align,
							className: `rounded-lg border px-2 py-2 text-xs font-semibold capitalize ${element.align === align ? "border-brand-secondary bg-brand-soft text-brand-ink" : "text-slate-600"}`,
							children: align
						}, align))
					})] }),
					/* @__PURE__ */ jsx(ColorPalette, {
						label: "Text color",
						value: element.color,
						colors: limits.colors,
						onChange: (color) => onUpdate({ color })
					})
				] }),
				["rectangle", "ellipse"].includes(element.type) && /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx(ColorPalette, {
						label: "Fill",
						value: element.fill,
						colors: limits.colors,
						allowNone: true,
						onChange: (fill) => onUpdate({ fill })
					}),
					/* @__PURE__ */ jsx(ColorPalette, {
						label: "Stroke",
						value: element.stroke,
						colors: limits.colors,
						allowNone: true,
						onChange: (stroke) => onUpdate({ stroke })
					}),
					/* @__PURE__ */ jsx(Field, {
						label: `Stroke width ${element.strokeWidth ?? 2} pt`,
						children: /* @__PURE__ */ jsx("input", {
							type: "range",
							min: 0,
							max: 12,
							step: .5,
							value: element.strokeWidth ?? 2,
							onChange: (event) => onUpdate({ strokeWidth: Number(event.target.value) }),
							className: "w-full accent-brand-secondary"
						})
					})
				] }),
				["line", "check"].includes(element.type) && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ColorPalette, {
					label: "Stroke",
					value: element.stroke,
					colors: limits.colors,
					onChange: (stroke) => onUpdate({ stroke })
				}), /* @__PURE__ */ jsx(Field, {
					label: `Stroke width ${element.strokeWidth ?? 2} pt`,
					children: /* @__PURE__ */ jsx("input", {
						type: "range",
						min: .5,
						max: 12,
						step: .5,
						value: element.strokeWidth ?? 2,
						onChange: (event) => onUpdate({ strokeWidth: Number(event.target.value) }),
						className: "w-full accent-brand-secondary"
					})
				})] }),
				element.type === "image" && /* @__PURE__ */ jsx("p", {
					className: "rounded-lg bg-slate-50 p-3 text-xs text-slate-500",
					children: "Images are embedded as JPEG in the generated PDF. Drag the corners to resize or replace the image by adding a new one."
				}),
				/* @__PURE__ */ jsx(OpacityControl, {
					value: element.opacity,
					onChange: (opacity) => onUpdate({ opacity })
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-3 gap-2 border-t pt-3",
					children: [
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onLayer("forward"),
							className: "inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold text-slate-600 hover:text-brand-secondary",
							title: "Bring forward",
							children: [/* @__PURE__ */ jsx(ArrowUp, { size: 14 }), "Front"]
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onLayer("backward"),
							className: "inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold text-slate-600 hover:text-brand-secondary",
							title: "Send backward",
							children: [/* @__PURE__ */ jsx(ArrowDown, { size: 14 }), "Back"]
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: onRemove,
							className: "inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 px-2 py-2 text-xs font-semibold text-red-600 hover:bg-red-50",
							children: [/* @__PURE__ */ jsx(Trash2, { size: 14 }), "Delete"]
						})
					]
				})
			]
		})]
	});
}
// resources/js/components/tools/pdf/create-pdf-page-rail.tsx
function CreatePdfPageRail({ document, pageWidth, pageHeight, images, activePage, maxPages, onSelectPage, onAddPage, onDuplicatePage, onDeletePage, onMovePage }) {
	const scale = 96 / pageWidth;
	const canAdd = document.pages.length < maxPages;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0",
		children: [document.pages.map((page, index) => /* @__PURE__ */ jsxs("div", {
			className: "w-[104px] shrink-0",
			children: [/* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => onSelectPage(index),
				"aria-current": activePage === index ? "page" : void 0,
				className: `group relative block w-full overflow-hidden rounded-md border-2 bg-white transition-colors ${activePage === index ? "border-brand-secondary" : "border-slate-200 hover:border-brand-secondary/60"}`,
				style: { aspectRatio: `${pageWidth} / ${pageHeight}` },
				"aria-label": `Page ${index + 1}`,
				children: [/* @__PURE__ */ jsx("div", {
					className: "pointer-events-none absolute left-1 top-1",
					style: {
						width: pageWidth,
						height: pageHeight,
						transform: `scale(${scale})`,
						transformOrigin: "top left"
					},
					children: page.elements.map((element) => /* @__PURE__ */ jsx(CreatePdfElementView, {
						element,
						scale: 1,
						imageUrl: element.type === "image" ? images[element.imageIndex ?? -1]?.url : void 0
					}, element.id))
				}), activePage === index && /* @__PURE__ */ jsx("span", { className: "absolute inset-0 ring-2 ring-inset ring-brand-secondary" })]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-1",
				children: [/* @__PURE__ */ jsxs("span", {
					className: `block text-xs font-semibold ${activePage === index ? "text-brand-ink" : "text-slate-500"}`,
					children: ["Page ", index + 1]
				}), /* @__PURE__ */ jsxs("div", {
					className: "mt-0.5 flex items-center gap-0.5",
					children: [
						/* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": `Move page ${index + 1} up`,
							title: "Move up",
							disabled: index === 0,
							onClick: () => onMovePage(index, index - 1),
							className: "grid size-5 place-items-center rounded text-slate-500 hover:text-brand-secondary disabled:opacity-30",
							children: /* @__PURE__ */ jsx(ChevronUp, { size: 13 })
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": `Move page ${index + 1} down`,
							title: "Move down",
							disabled: index === document.pages.length - 1,
							onClick: () => onMovePage(index, index + 1),
							className: "grid size-5 place-items-center rounded text-slate-500 hover:text-brand-secondary disabled:opacity-30",
							children: /* @__PURE__ */ jsx(ChevronDown, { size: 13 })
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": `Duplicate page ${index + 1}`,
							title: "Duplicate",
							disabled: !canAdd,
							onClick: () => onDuplicatePage(index),
							className: "grid size-5 place-items-center rounded text-slate-500 hover:text-brand-secondary disabled:opacity-30",
							children: /* @__PURE__ */ jsx(Copy, { size: 12 })
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": `Delete page ${index + 1}`,
							title: "Delete",
							onClick: () => onDeletePage(index),
							className: "grid size-5 place-items-center rounded text-slate-500 hover:text-red-600",
							children: /* @__PURE__ */ jsx(Trash2, { size: 12 })
						})
					]
				})]
			})]
		}, page.id)), /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: onAddPage,
			disabled: !canAdd,
			className: "grid h-[104px] w-[104px] shrink-0 place-items-center rounded-md border-2 border-dashed border-slate-300 bg-white/60 text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary disabled:cursor-not-allowed disabled:opacity-40",
			"aria-label": "Add page",
			children: /* @__PURE__ */ jsxs("span", {
				className: "text-center text-xs font-semibold",
				children: [/* @__PURE__ */ jsx(Plus, {
					className: "mx-auto",
					size: 20
				}), "Add page"]
			})
		})]
	});
}
({ ...Object.fromEntries(Array.from({ length: 10 }, (_, index) => [String(index), 556])) });
var MIN_SIZE = 8;
var WINANSI_PATTERN = /^[\u0020-\u007E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201A\u201C\u201D\u201E\u2020\u2021\u2022\u2026\u2030\u2039\u203A\u20AC\u2122\n\t]+$/u;
function newId() {
	return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
function pageDimensions(document, limits) {
	const size = limits.pageSizes.find((candidate) => candidate.id === document.pageSize) ?? limits.pageSizes[0];
	const width = Number(size?.width ?? 595.276);
	const height = Number(size?.height ?? 841.89);
	return document.orientation === "landscape" ? {
		width: height,
		height: width
	} : {
		width,
		height
	};
}
function createPdfDocument(limits) {
	return {
		name: "Untitled document",
		pageSize: limits.pageSizes[0]?.id ?? "a4",
		orientation: "portrait",
		pages: [{
			id: newId(),
			elements: []
		}]
	};
}
function dateText() {
	return (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, {
		year: "numeric",
		month: "short",
		day: "numeric"
	});
}
function timeText() {
	return (/* @__PURE__ */ new Date()).toLocaleTimeString(void 0, {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function createElement(type, pageWidth, pageHeight, limits, offset = 0, asset, imageIndex) {
	const nudge = offset % 6 * 10;
	const base = {
		id: newId(),
		type,
		opacity: 1,
		x: 72 + nudge,
		y: 72 + nudge,
		width: 200,
		height: 48
	};
	switch (type) {
		case "text": return {
			...base,
			width: Math.min(320, pageWidth - 144),
			height: 48,
			text: "Text",
			fontFamily: limits.fonts[0] ?? "helvetica",
			fontSize: 18,
			bold: false,
			italic: false,
			color: "#111827",
			align: "left",
			lineHeight: 1.3
		};
		case "date": return {
			...base,
			x: 72 + nudge,
			y: pageHeight - 120,
			width: 180,
			height: 28,
			text: dateText(),
			fontFamily: limits.fonts[0] ?? "helvetica",
			fontSize: 14,
			bold: false,
			italic: false,
			color: "#374151",
			align: "left",
			lineHeight: 1.3
		};
		case "time": return {
			...base,
			x: 300 + nudge,
			y: pageHeight - 120,
			width: 140,
			height: 28,
			text: timeText(),
			fontFamily: limits.fonts[0] ?? "helvetica",
			fontSize: 14,
			bold: false,
			italic: false,
			color: "#374151",
			align: "left",
			lineHeight: 1.3
		};
		case "highlight": return {
			...base,
			y: 400 + nudge,
			width: Math.min(260, pageWidth - 144),
			height: 24,
			opacity: .35,
			fill: limits.highlightColor
		};
		case "blackout": return {
			...base,
			y: 440 + nudge,
			width: Math.min(200, pageWidth - 144),
			height: 24,
			fill: limits.blackoutColor
		};
		case "rectangle": return {
			...base,
			y: 200 + nudge,
			width: Math.min(160, pageWidth - 144),
			height: 100,
			fill: "none",
			stroke: "#111827",
			strokeWidth: 2
		};
		case "ellipse": return {
			...base,
			x: 260 + nudge,
			y: 200 + nudge,
			width: Math.min(150, pageWidth - 332),
			height: 100,
			fill: "none",
			stroke: "#111827",
			strokeWidth: 2
		};
		case "line": return {
			...base,
			y: 340 + nudge,
			width: Math.min(260, pageWidth - 144),
			height: 60,
			stroke: "#111827",
			strokeWidth: 2
		};
		case "check": return {
			...base,
			x: pageWidth - 120 - nudge,
			y: 200 + nudge,
			width: 44,
			height: 44,
			stroke: "#16a34a",
			strokeWidth: 3
		};
		case "image": {
			if (!asset || imageIndex == null) return {
				...base,
				width: 120,
				height: 80
			};
			const scale = Math.min(320 / asset.width, 320 / asset.height, 1);
			const width = Math.max(40, asset.width * scale);
			const height = Math.max(40, asset.height * scale);
			return {
				...base,
				x: 72 + nudge,
				y: forPage(500 + nudge, pageHeight, height),
				width,
				height,
				imageIndex
			};
		}
	}
}
function forPage(value, pageSize, elementSize) {
	return Math.max(0, Math.min(value, pageSize - elementSize));
}
function layoutText(limits, options) {
	return {
		id: newId(),
		type: "text",
		opacity: 1,
		fontFamily: limits.fonts[0] ?? "helvetica",
		fontSize: 14,
		bold: false,
		italic: false,
		color: "#111827",
		align: "left",
		lineHeight: 1.35,
		...options
	};
}
function layoutLine(x, y, width, height = 1, stroke = "#9ca3af") {
	return {
		id: newId(),
		type: "line",
		x,
		y,
		width,
		height,
		opacity: 1,
		stroke,
		strokeWidth: 1
	};
}
function layoutCheck(x, y, size = 20) {
	return {
		id: newId(),
		type: "check",
		x,
		y,
		width: size,
		height: size,
		opacity: 1,
		stroke: "#16a34a",
		strokeWidth: 2.5
	};
}
function layoutDateText() {
	return (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, {
		year: "numeric",
		month: "short",
		day: "numeric"
	});
}
var PDF_LAYOUTS = [
	{
		id: "blank",
		name: "Blank page",
		description: "Clear the current page.",
		build: () => []
	},
	{
		id: "title",
		name: "Title page",
		description: "Centered title, subtitle and date.",
		build: (width, height, limits) => {
			const content = Math.max(160, width - 112);
			return [
				layoutText(limits, {
					text: "Document title",
					x: 56,
					y: height * .3,
					width: content,
					height: 90,
					fontSize: 36,
					bold: true,
					align: "center",
					lineHeight: 1.15
				}),
				layoutText(limits, {
					text: "Subtitle or short description",
					x: 56,
					y: height * .3 + 100,
					width: content,
					height: 36,
					fontSize: 16,
					color: "#6b7280",
					align: "center",
					lineHeight: 1.3
				}),
				layoutLine(width / 2 - 80, height * .3 + 150, 160, 1, "#2563eb"),
				layoutText(limits, {
					text: layoutDateText(),
					x: 56,
					y: height - 104,
					width: content,
					height: 28,
					fontSize: 11,
					color: "#6b7280",
					align: "center",
					lineHeight: 1.3
				})
			];
		}
	},
	{
		id: "report",
		name: "Report",
		description: "Title, headings and report body sections.",
		build: (width, height, limits) => {
			const content = Math.max(160, width - 112);
			const secondHeading = Math.min(Math.max(330, height * .55), height - 230);
			return [
				layoutText(limits, {
					text: "Report title",
					x: 56,
					y: 52,
					width: content - 210,
					height: 40,
					fontSize: 24,
					bold: true,
					lineHeight: 1.2
				}),
				layoutText(limits, {
					text: layoutDateText(),
					x: width - 236,
					y: 58,
					width: 180,
					height: 24,
					fontSize: 11,
					color: "#6b7280",
					align: "right",
					lineHeight: 1.3
				}),
				layoutLine(56, 106, content, 1),
				layoutText(limits, {
					text: "Section heading",
					x: 56,
					y: 128,
					width: content,
					height: 28,
					fontSize: 16,
					bold: true,
					lineHeight: 1.25
				}),
				layoutText(limits, {
					text: "Write your report content here. Double-click any text element to edit it, or use the toolbar to add images, shapes and highlights.",
					x: 56,
					y: 164,
					width: content,
					height: Math.max(90, secondHeading - 190),
					fontSize: 12,
					lineHeight: 1.55
				}),
				layoutText(limits, {
					text: "Next section",
					x: 56,
					y: secondHeading,
					width: content,
					height: 28,
					fontSize: 16,
					bold: true,
					lineHeight: 1.25
				}),
				layoutText(limits, {
					text: "Add the next part of your report here. Every layout can be edited freely after it is applied.",
					x: 56,
					y: secondHeading + 36,
					width: content,
					height: Math.max(80, height - secondHeading - 136),
					fontSize: 12,
					lineHeight: 1.55
				}),
				layoutLine(56, height - 74, content, 1),
				layoutText(limits, {
					text: "Benchly Labs",
					x: 56,
					y: height - 62,
					width: content,
					height: 24,
					fontSize: 10,
					color: "#9ca3af",
					lineHeight: 1.2
				})
			];
		}
	},
	{
		id: "two-column",
		name: "Two columns",
		description: "Title with two balanced text columns.",
		build: (width, height, limits) => {
			const content = Math.max(160, width - 112);
			const gap = 24;
			const columnWidth = (content - gap) / 2;
			const bodyHeight = Math.max(100, height - 218);
			return [
				layoutText(limits, {
					text: "Two-column page",
					x: 56,
					y: 52,
					width: content,
					height: 40,
					fontSize: 24,
					bold: true,
					lineHeight: 1.2
				}),
				layoutLine(56, 106, content, 1),
				layoutText(limits, {
					text: "Column one",
					x: 56,
					y: 128,
					width: columnWidth,
					height: 28,
					fontSize: 14,
					bold: true,
					lineHeight: 1.25
				}),
				layoutText(limits, {
					text: "Add your first column content here. This column is ready for notes, comparisons or supporting details.",
					x: 56,
					y: 164,
					width: columnWidth,
					height: bodyHeight,
					fontSize: 12,
					lineHeight: 1.55
				}),
				layoutText(limits, {
					text: "Column two",
					x: 56 + columnWidth + gap,
					y: 128,
					width: columnWidth,
					height: 28,
					fontSize: 14,
					bold: true,
					lineHeight: 1.25
				}),
				layoutText(limits, {
					text: "Add your second column content here. Use the rulers and snap guides to keep both columns visually aligned.",
					x: 56 + columnWidth + gap,
					y: 164,
					width: columnWidth,
					height: bodyHeight,
					fontSize: 12,
					lineHeight: 1.55
				})
			];
		}
	},
	{
		id: "letter",
		name: "Letter",
		description: "Sender, recipient, date, body and signature.",
		build: (width, height, limits) => {
			const content = Math.max(160, width - 112);
			const bodyHeight = Math.max(110, height - 440);
			return [
				layoutText(limits, {
					text: "Your Name\nYour Address\nCity, Country",
					x: 56,
					y: 52,
					width: 240,
					height: 78,
					fontSize: 11,
					color: "#6b7280",
					lineHeight: 1.4
				}),
				layoutText(limits, {
					text: layoutDateText(),
					x: width - 236,
					y: 52,
					width: 180,
					height: 24,
					fontSize: 11,
					color: "#6b7280",
					align: "right",
					lineHeight: 1.3
				}),
				layoutText(limits, {
					text: "Recipient Name\nCompany\nAddress",
					x: 56,
					y: 158,
					width: 260,
					height: 78,
					fontSize: 11,
					lineHeight: 1.4
				}),
				layoutText(limits, {
					text: "Dear Recipient,",
					x: 56,
					y: 268,
					width: content,
					height: 28,
					fontSize: 12,
					lineHeight: 1.3
				}),
				layoutText(limits, {
					text: "Write your letter here. Double-click this text to replace it with your message, then adjust the spacing with the rulers and snap guides.",
					x: 56,
					y: 306,
					width: content,
					height: bodyHeight,
					fontSize: 12,
					lineHeight: 1.6
				}),
				layoutText(limits, {
					text: "Sincerely,",
					x: 56,
					y: height - 122,
					width: content,
					height: 28,
					fontSize: 12,
					lineHeight: 1.3
				}),
				layoutLine(56, height - 78, 220, 1),
				layoutText(limits, {
					text: "Your name",
					x: 56,
					y: height - 66,
					width: 220,
					height: 24,
					fontSize: 10,
					color: "#9ca3af",
					lineHeight: 1.2
				})
			];
		}
	},
	{
		id: "checklist",
		name: "Checklist",
		description: "A title and five checkable rows.",
		build: (width, height, limits) => {
			const content = Math.max(160, width - 112);
			const start = 146;
			const rowHeight = Math.min(46, Math.max(34, (height - start - 100) / 5));
			const elements = [
				layoutText(limits, {
					text: "Checklist",
					x: 56,
					y: 52,
					width: content,
					height: 40,
					fontSize: 24,
					bold: true,
					lineHeight: 1.2
				}),
				layoutLine(56, 106, content, 1),
				layoutText(limits, {
					text: layoutDateText(),
					x: width - 236,
					y: 58,
					width: 180,
					height: 24,
					fontSize: 11,
					color: "#6b7280",
					align: "right",
					lineHeight: 1.3
				})
			];
			for (let index = 0; index < 5; index++) {
				const y = start + index * rowHeight;
				elements.push(layoutCheck(56, y));
				elements.push(layoutText(limits, {
					text: `Checklist item ${index + 1}`,
					x: 88,
					y: y - 2,
					width: content - 32,
					height: Math.min(32, rowHeight),
					fontSize: 12,
					lineHeight: 1.35
				}));
				if (index < 4) elements.push(layoutLine(56, y + rowHeight - 7, content, 1));
			}
			return elements;
		}
	},
	{
		id: "invoice",
		name: "Invoice",
		description: "Invoice header, bill-to block, line items and total.",
		build: (width, height, limits) => {
			const content = Math.max(160, width - 112);
			const rowStart = 286;
			const rowHeight = Math.min(42, Math.max(30, (height - rowStart - 170) / 3));
			const amountX = width - 196;
			const quantityX = width - 276;
			const totalY = Math.min(height - 116, rowStart + rowHeight * 3 + 40);
			const elements = [
				layoutText(limits, {
					text: "INVOICE",
					x: 56,
					y: 52,
					width: 300,
					height: 46,
					fontSize: 30,
					bold: true,
					lineHeight: 1.1
				}),
				layoutText(limits, {
					text: `Invoice #: INV-001\nDate: ${layoutDateText()}\nDue: On receipt`,
					x: width - 256,
					y: 52,
					width: 200,
					height: 74,
					fontSize: 11,
					color: "#6b7280",
					align: "right",
					lineHeight: 1.5
				}),
				layoutLine(56, 136, content, 1),
				layoutText(limits, {
					text: "Bill to\nClient name\nClient address",
					x: 56,
					y: 156,
					width: 260,
					height: 78,
					fontSize: 11,
					lineHeight: 1.4
				}),
				layoutText(limits, {
					text: "Description",
					x: 56,
					y: 246,
					width: quantityX - 72,
					height: 24,
					fontSize: 10,
					bold: true,
					color: "#6b7280",
					lineHeight: 1.2
				}),
				layoutText(limits, {
					text: "Qty",
					x: quantityX,
					y: 246,
					width: 60,
					height: 24,
					fontSize: 10,
					bold: true,
					color: "#6b7280",
					align: "right",
					lineHeight: 1.2
				}),
				layoutText(limits, {
					text: "Amount",
					x: amountX,
					y: 246,
					width: 140,
					height: 24,
					fontSize: 10,
					bold: true,
					color: "#6b7280",
					align: "right",
					lineHeight: 1.2
				}),
				layoutLine(56, 274, content, 1)
			];
			for (let index = 0; index < 3; index++) {
				const y = rowStart + index * rowHeight;
				elements.push(layoutText(limits, {
					text: `Service or item ${index + 1}`,
					x: 56,
					y,
					width: quantityX - 72,
					height: Math.min(28, rowHeight),
					fontSize: 11,
					lineHeight: 1.3
				}));
				elements.push(layoutText(limits, {
					text: "1",
					x: quantityX,
					y,
					width: 60,
					height: 24,
					fontSize: 11,
					align: "right",
					lineHeight: 1.3
				}));
				elements.push(layoutText(limits, {
					text: "0.00",
					x: amountX,
					y,
					width: 140,
					height: 24,
					fontSize: 11,
					align: "right",
					lineHeight: 1.3
				}));
			}
			elements.push(layoutLine(56, totalY - 12, content, 1));
			elements.push(layoutText(limits, {
				text: "Total: 0.00",
				x: width - 276,
				y: totalY,
				width: 220,
				height: 32,
				fontSize: 16,
				bold: true,
				align: "right",
				lineHeight: 1.3
			}));
			elements.push(layoutText(limits, {
				text: "Thank you for your business.",
				x: 56,
				y: height - 64,
				width: content,
				height: 24,
				fontSize: 10,
				color: "#9ca3af",
				lineHeight: 1.2
			}));
			return elements;
		}
	}
];
function clampElement(element, pageWidth, pageHeight) {
	const isLine = element.type === "line";
	const width = isLine ? Math.max(0, Math.min(element.width, pageWidth)) : Math.max(MIN_SIZE, Math.min(element.width, pageWidth));
	const height = isLine ? Math.max(0, Math.min(element.height, pageHeight)) : Math.max(MIN_SIZE, Math.min(element.height, pageHeight));
	const x = Math.max(0, Math.min(element.x, pageWidth - width));
	const y = Math.max(0, Math.min(element.y, pageHeight - height));
	return {
		...element,
		x,
		y,
		width,
		height
	};
}
/** Coordinates below this point are PDF points measured from the top-left of the page. */
function toServerDocument(document) {
	return {
		name: document.name,
		pageSize: document.pageSize,
		orientation: document.orientation,
		pages: document.pages.map((page) => ({ elements: page.elements.map((element) => {
			const { id: _id, imageIndex, ...rest } = element;
			return element.type === "image" ? {
				...rest,
				image: imageIndex ?? 0
			} : rest;
		}) }))
	};
}
function validateDocument(document, images, limits) {
	const errors = [];
	const name = document.name.trim();
	if (name === "" || name.length > limits.maxNameLength) errors.push(`Enter a document name of ${limits.maxNameLength} characters or fewer.`);
	if (document.pages.length < 1 || document.pages.length > limits.maxPages) errors.push(`The document must have between 1 and ${limits.maxPages} pages.`);
	const elements = document.pages.flatMap((page) => page.elements);
	if (elements.length > limits.maxElements) errors.push(`The document has too many elements (maximum ${limits.maxElements}).`);
	if (document.pages.some((page) => page.elements.length > limits.maxElementsPerPage)) errors.push(`A page has too many elements (maximum ${limits.maxElementsPerPage}).`);
	for (const element of elements) {
		if ([
			"text",
			"date",
			"time"
		].includes(element.type)) {
			const text = (element.text ?? "").trim();
			if (text === "") {
				errors.push("Remove or fill in every text element before downloading.");
				break;
			}
			if (text.length > limits.maxTextLength) {
				errors.push(`Text elements must be ${limits.maxTextLength} characters or fewer.`);
				break;
			}
			if (!WINANSI_PATTERN.test(text)) {
				errors.push("Use printable Latin-1 letters, numbers, spaces and punctuation only.");
				break;
			}
		}
		if (element.type === "image" && !images[element.imageIndex ?? -1]) {
			errors.push("Re-add the image that could not be restored from your draft.");
			break;
		}
	}
	if (images.length > limits.maxImages) errors.push(`You can add up to ${limits.maxImages} images.`);
	if (new Blob([JSON.stringify(toServerDocument(document))]).size > limits.maxPayloadBytes) errors.push("The document is too large. Reduce its content and try again.");
	return Array.from(new Set(errors));
}
// resources/js/components/tools/pdf/create-pdf-layout-picker.tsx
var icons = {
	blank: File,
	title: Heading1,
	report: FileText,
	"two-column": Columns2,
	letter: Mail,
	checklist: ListChecks,
	invoice: Receipt
};
function CreatePdfLayoutPicker({ onApply }) {
	const [open, setOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsx(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(LayoutTemplate, {
					"aria-hidden": "true",
					size: 16
				}),
				"aria-label": "Apply a page layout",
				"aria-expanded": open,
				children: /* @__PURE__ */ jsx("span", {
					className: "hidden md:inline",
					children: "Layouts"
				})
			})
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			className: "w-80 p-2",
			align: "start",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "px-2 py-1.5",
				children: [/* @__PURE__ */ jsx("p", {
					className: "text-[11px] font-bold uppercase tracking-wide text-slate-400",
					children: "Page layouts"
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-xs leading-5 text-slate-500",
					children: "Replaces the current page. You can undo the change."
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "grid gap-0.5",
				children: PDF_LAYOUTS.map((layout) => {
					const Icon = icons[layout.id];
					return /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => {
							onApply(layout.id);
							setOpen(false);
						},
						className: "flex w-full items-start gap-2 rounded-md p-2 text-left transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: [/* @__PURE__ */ jsx(Icon, {
							"aria-hidden": "true",
							size: 16,
							className: "mt-0.5 shrink-0 text-brand-secondary"
						}), /* @__PURE__ */ jsxs("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("span", {
								className: "block text-sm font-semibold text-brand-strong",
								children: layout.name
							}), /* @__PURE__ */ jsx("span", {
								className: "block text-xs leading-5 text-slate-500",
								children: layout.description
							})]
						})]
					}, layout.id);
				})
			})]
		})]
	});
}
// resources/js/hooks/use-media-query.ts
function useMediaQuery(query) {
	const [matches, setMatches] = useState(() => {
		if (typeof window === "undefined") return false;
		return window.matchMedia(query).matches;
	});
	useEffect(() => {
		const media = window.matchMedia(query);
		const update = () => setMatches(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, [query]);
	return matches;
}
// resources/js/hooks/use-pdf-toolbar-preferences.ts
var PDF_TOOLBAR_STORAGE_KEY = "benchly.create-pdf.toolbar.v1";
var empty = {
	usage: {},
	pinned: [],
	suppressed: []
};
function load() {
	if (typeof window === "undefined") return empty;
	try {
		const raw = window.localStorage.getItem(PDF_TOOLBAR_STORAGE_KEY);
		if (!raw) return empty;
		const parsed = JSON.parse(raw);
		return {
			usage: parsed.usage && typeof parsed.usage === "object" ? Object.fromEntries(Object.entries(parsed.usage).filter(([, value]) => typeof value === "number" && Number.isFinite(value) && value > 0).map(([key, value]) => [key, Math.min(999, Math.floor(value))])) : {},
			pinned: Array.isArray(parsed.pinned) ? parsed.pinned.filter((value) => typeof value === "string") : [],
			suppressed: Array.isArray(parsed.suppressed) ? parsed.suppressed.filter((value) => typeof value === "string") : []
		};
	} catch {
		return empty;
	}
}
function usePdfToolbarPreferences() {
	const [preferences, setPreferences] = useState(load);
	const preferencesRef = useRef(preferences);
	useEffect(() => {
		preferencesRef.current = preferences;
	}, [preferences]);
	const write = useCallback((next) => {
		preferencesRef.current = next;
		setPreferences(next);
		try {
			window.localStorage.setItem(PDF_TOOLBAR_STORAGE_KEY, JSON.stringify(next));
		} catch {}
	}, []);
	return {
		preferences,
		recordUsage: useCallback((tool) => {
			const current = preferencesRef.current;
			const nextCount = Math.min(999, (current.usage[tool] ?? 0) + 1);
			write({
				...current,
				usage: {
					...current.usage,
					[tool]: nextCount
				}
			});
		}, [write]),
		togglePin: useCallback((tool) => {
			const current = preferencesRef.current;
			const pinned = current.pinned.includes(tool);
			write({
				...current,
				pinned: pinned ? current.pinned.filter((value) => value !== tool) : [...current.pinned, tool],
				suppressed: pinned ? Array.from(/* @__PURE__ */ new Set([...current.suppressed, tool])) : current.suppressed.filter((value) => value !== tool)
			});
		}, [write]),
		suppressTool: useCallback((tool) => {
			const current = preferencesRef.current;
			write({
				...current,
				pinned: current.pinned.filter((value) => value !== tool),
				suppressed: Array.from(/* @__PURE__ */ new Set([...current.suppressed, tool]))
			});
		}, [write]),
		isPinned: (tool) => preferences.pinned.includes(tool),
		isSuppressed: (tool) => preferences.suppressed.includes(tool)
	};
}
// resources/js/components/tools/pdf/create-pdf-toolbar.tsx
var insertTools = [
	{
		id: "text",
		label: "Text",
		icon: /* @__PURE__ */ jsx(Type, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: false
	},
	{
		id: "highlight",
		label: "Highlight",
		icon: /* @__PURE__ */ jsx(Highlighter, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	},
	{
		id: "blackout",
		label: "Blackout",
		icon: /* @__PURE__ */ jsx(Square, {
			"aria-hidden": "true",
			size: 16,
			fill: "currentColor"
		}),
		pinnable: true
	},
	{
		id: "rectangle",
		label: "Rectangle",
		icon: /* @__PURE__ */ jsx(Square, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	},
	{
		id: "ellipse",
		label: "Ellipse",
		icon: /* @__PURE__ */ jsx(Circle, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	},
	{
		id: "line",
		label: "Line",
		icon: /* @__PURE__ */ jsx(Minus, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	},
	{
		id: "check",
		label: "Check",
		icon: /* @__PURE__ */ jsx(Check, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	},
	{
		id: "date",
		label: "Date",
		icon: /* @__PURE__ */ jsx(Calendar, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	},
	{
		id: "time",
		label: "Time",
		icon: /* @__PURE__ */ jsx(Clock, {
			"aria-hidden": "true",
			size: 16
		}),
		pinnable: true
	}
];
var insertToolsById = Object.fromEntries(insertTools.map((tool) => [tool.id, tool]));
function CreatePdfToolbar({ canUndo, canRedo, hasSelection, zoom, elementCount, snapEnabled, onAddElement, onAddImage, onUndo, onRedo, onZoomIn, onZoomOut, onFit, onDelete, onApplyLayout, onToggleSnap }) {
	const { preferences, recordUsage, togglePin, suppressTool, isPinned } = usePdfToolbarPreferences();
	const [moreOpen, setMoreOpen] = useState(false);
	const isWide = useMediaQuery("(min-width: 1280px)");
	const isDesktop = useMediaQuery("(min-width: 1024px)");
	const isTablet = useMediaQuery("(min-width: 768px)");
	const showZoom = isTablet;
	const maxPromoted = isWide ? 3 : isDesktop ? 2 : isTablet ? 1 : 0;
	const pinnable = insertTools.filter((tool) => tool.pinnable);
	const pinnedIds = preferences.pinned.filter((id) => insertToolsById[id]?.pinnable);
	const autoPromoted = Object.entries(preferences.usage).filter(([id, count]) => insertToolsById[id]?.pinnable && count >= 3 && !preferences.pinned.includes(id) && !preferences.suppressed.includes(id)).sort((first, second) => second[1] - first[1]).map(([id]) => id);
	const promotedIds = Array.from(/* @__PURE__ */ new Set([...pinnedIds, ...autoPromoted])).slice(0, maxPromoted);
	const primaryInsertIds = /* @__PURE__ */ new Set(["text", ...promotedIds]);
	const moreInsertTools = pinnable.filter((tool) => !primaryInsertIds.has(tool.id));
	const frequentTools = moreInsertTools.filter((tool) => (preferences.usage[tool.id] ?? 0) > 0 || isPinned(tool.id)).sort((first, second) => {
		const pinnedDifference = Number(isPinned(second.id)) - Number(isPinned(first.id));
		return pinnedDifference !== 0 ? pinnedDifference : (preferences.usage[second.id] ?? 0) - (preferences.usage[first.id] ?? 0);
	}).slice(0, 4);
	const frequentIds = new Set(frequentTools.map((tool) => tool.id));
	const remainingInsertTools = moreInsertTools.filter((tool) => !frequentIds.has(tool.id));
	const moreCount = moreInsertTools.length + 3 + (showZoom ? 0 : 2);
	const invokeInsert = (tool) => {
		recordUsage(tool.id);
		onAddElement(tool.id);
		setMoreOpen(false);
	};
	const promotedButtons = promotedIds.map((id) => {
		const tool = insertToolsById[id];
		if (!tool) return null;
		return /* @__PURE__ */ jsx(ToolToolbarButton, {
			icon: tool.icon,
			"aria-label": tool.label,
			title: tool.label,
			onClick: () => invokeInsert(tool),
			children: /* @__PURE__ */ jsx("span", {
				className: "hidden lg:inline",
				children: tool.label
			})
		}, id);
	});
	const renderMoreTool = (tool) => /* @__PURE__ */ jsxs("div", {
		className: "flex items-center gap-1",
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			onClick: () => invokeInsert(tool),
			"aria-label": tool.label,
			className: "flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "shrink-0 text-slate-500",
					children: tool.icon
				}),
				/* @__PURE__ */ jsx("span", {
					className: "truncate",
					children: tool.label
				}),
				(preferences.usage[tool.id] ?? 0) > 0 && /* @__PURE__ */ jsx("span", {
					className: "ml-auto shrink-0 text-[10px] font-semibold tabular-nums text-slate-400",
					children: preferences.usage[tool.id]
				})
			]
		}), /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => togglePin(tool.id),
			"aria-label": isPinned(tool.id) ? `Unpin ${tool.label}` : `Pin ${tool.label} to the toolbar`,
			title: isPinned(tool.id) ? "Unpin from toolbar" : "Keep in toolbar",
			className: `grid size-7 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary ${isPinned(tool.id) ? "bg-brand-soft text-brand-ink" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"}`,
			children: /* @__PURE__ */ jsx(Pin, {
				"aria-hidden": "true",
				size: 13,
				fill: isPinned(tool.id) ? "currentColor" : "none"
			})
		})]
	}, tool.id);
	const moreMenu = /* @__PURE__ */ jsxs(Popover, {
		open: moreOpen,
		onOpenChange: setMoreOpen,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsxs(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(MoreHorizontal, {
					"aria-hidden": "true",
					size: 17
				}),
				"aria-label": "More tools",
				"aria-expanded": moreOpen,
				className: moreOpen ? "bg-(--surface) text-brand-ink" : "",
				children: [/* @__PURE__ */ jsx("span", {
					className: "hidden sm:inline",
					children: "More"
				}), moreCount > 0 && /* @__PURE__ */ jsx("span", {
					className: "hidden rounded-full bg-slate-200 px-1.5 text-[10px] font-bold tabular-nums text-slate-600 sm:inline",
					children: moreCount
				})]
			})
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			className: "max-h-[70vh] w-72 overflow-y-auto p-2",
			align: "end",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "px-2 py-1.5",
					children: [/* @__PURE__ */ jsx("p", {
						className: "text-[11px] font-bold uppercase tracking-wide text-slate-400",
						children: "More tools"
					}), /* @__PURE__ */ jsxs("p", {
						className: "mt-1 text-xs text-slate-500",
						children: [
							elementCount,
							" ",
							elementCount === 1 ? "element" : "elements",
							" on this document"
						]
					})]
				}),
				frequentTools.length > 0 && /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx("p", {
						className: "px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-brand-ink",
						children: "Frequently used"
					}),
					frequentTools.map(renderMoreTool),
					/* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-slate-200" })
				] }),
				remainingInsertTools.length > 0 && /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx("p", {
						className: "px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400",
						children: "Insert"
					}),
					remainingInsertTools.map(renderMoreTool),
					/* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-slate-200" })
				] }),
				promotedIds.length > 0 && /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx("p", {
						className: "px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400",
						children: "In toolbar"
					}),
					promotedIds.map((id) => {
						const tool = insertToolsById[id];
						if (!tool) return null;
						return /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-slate-600",
							children: [
								/* @__PURE__ */ jsx("span", {
									className: "shrink-0 text-slate-400",
									children: tool.icon
								}),
								/* @__PURE__ */ jsx("span", {
									className: "truncate",
									children: tool.label
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => isPinned(id) ? togglePin(id) : suppressTool(id),
									"aria-label": `Remove ${tool.label} from toolbar`,
									title: "Remove from toolbar",
									className: "ml-auto grid size-7 shrink-0 place-items-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
									children: /* @__PURE__ */ jsx(PinOff, {
										"aria-hidden": "true",
										size: 13
									})
								})
							]
						}, `primary-${id}`);
					}),
					/* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-slate-200" })
				] }),
				/* @__PURE__ */ jsx("p", {
					className: "px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400",
					children: "Actions"
				}),
				/* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => {
						onToggleSnap();
						setMoreOpen(false);
					},
					"aria-pressed": snapEnabled,
					className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: [
						/* @__PURE__ */ jsx(Magnet, {
							"aria-hidden": "true",
							size: 16,
							className: "text-slate-500"
						}),
						/* @__PURE__ */ jsx("span", { children: "Snap guides" }),
						/* @__PURE__ */ jsx("span", {
							className: "ml-auto text-[10px] font-semibold uppercase tracking-wide text-slate-400",
							children: snapEnabled ? "On" : "Off"
						})
					]
				}),
				/* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => {
						onDelete();
						setMoreOpen(false);
					},
					disabled: !hasSelection,
					className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:pointer-events-none disabled:opacity-40",
					children: [/* @__PURE__ */ jsx(Trash2, {
						"aria-hidden": "true",
						size: 16
					}), /* @__PURE__ */ jsx("span", { children: "Delete selected" })]
				}),
				/* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => {
						onFit();
						setMoreOpen(false);
					},
					className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
					children: [/* @__PURE__ */ jsx(Maximize2, {
						"aria-hidden": "true",
						size: 16,
						className: "text-slate-500"
					}), /* @__PURE__ */ jsx("span", { children: "Fit to width" })]
				}),
				!showZoom && /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-slate-200" }),
					/* @__PURE__ */ jsx("p", {
						className: "px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-slate-400",
						children: "Zoom"
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => {
							onZoomOut();
							setMoreOpen(false);
						},
						className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: [
							/* @__PURE__ */ jsx(ZoomOut, {
								"aria-hidden": "true",
								size: 16,
								className: "text-slate-500"
							}),
							/* @__PURE__ */ jsx("span", { children: "Zoom out" }),
							/* @__PURE__ */ jsxs("span", {
								className: "ml-auto text-[10px] font-semibold tabular-nums text-slate-400",
								children: [Math.round(zoom * 100), "%"]
							})
						]
					}),
					/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => {
							onZoomIn();
							setMoreOpen(false);
						},
						className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-brand-soft hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
						children: [/* @__PURE__ */ jsx(ZoomIn, {
							"aria-hidden": "true",
							size: 16,
							className: "text-slate-500"
						}), /* @__PURE__ */ jsx("span", { children: "Zoom in" })]
					})
				] })
			]
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-toolbar": "create-pdf",
		className: "flex w-full min-w-0 items-center gap-1.5",
		children: [
			/* @__PURE__ */ jsx(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(MousePointer2, {
					"aria-hidden": "true",
					size: 16
				}),
				"aria-label": "Select",
				"aria-pressed": "true",
				className: "bg-(--surface) text-brand-ink",
				children: /* @__PURE__ */ jsx("span", {
					className: "hidden sm:inline",
					children: "Select"
				})
			}),
			/* @__PURE__ */ jsx(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(Type, {
					"aria-hidden": "true",
					size: 16
				}),
				"aria-label": "Text",
				title: "Text",
				onClick: () => invokeInsert(insertToolsById.text),
				children: /* @__PURE__ */ jsx("span", {
					className: "hidden md:inline",
					children: "Text"
				})
			}),
			/* @__PURE__ */ jsx(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(ImagePlus, {
					"aria-hidden": "true",
					size: 16
				}),
				"aria-label": "Image",
				title: "Image",
				onClick: onAddImage,
				children: /* @__PURE__ */ jsx("span", {
					className: "hidden md:inline",
					children: "Image"
				})
			}),
			/* @__PURE__ */ jsx(CreatePdfLayoutPicker, { onApply: onApplyLayout }),
			promotedButtons,
			/* @__PURE__ */ jsx(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(Undo2, {
					"aria-hidden": "true",
					size: 16
				}),
				disabled: !canUndo,
				onClick: onUndo,
				"aria-label": "Undo",
				children: /* @__PURE__ */ jsx("span", {
					className: "hidden xl:inline",
					children: "Undo"
				})
			}),
			/* @__PURE__ */ jsx(ToolToolbarButton, {
				icon: /* @__PURE__ */ jsx(Redo2, {
					"aria-hidden": "true",
					size: 16
				}),
				disabled: !canRedo,
				onClick: onRedo,
				"aria-label": "Redo",
				children: /* @__PURE__ */ jsx("span", {
					className: "hidden xl:inline",
					children: "Redo"
				})
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "ml-auto flex shrink-0 items-center gap-1.5",
				children: [
					/* @__PURE__ */ jsxs("span", {
						className: "hidden whitespace-nowrap rounded-full bg-(--surface)/70 px-3 py-1.5 text-sm font-medium text-slate-500 xl:inline",
						children: [
							elementCount,
							" ",
							elementCount === 1 ? "element" : "elements"
						]
					}),
					showZoom && /* @__PURE__ */ jsxs("div", {
						className: "inline-flex h-9 items-center rounded-lg border bg-white",
						children: [
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: onZoomOut,
								"aria-label": "Zoom out",
								className: "grid h-full w-8 place-items-center rounded-l-lg text-slate-600 hover:text-brand-secondary",
								children: /* @__PURE__ */ jsx(ZoomOut, { size: 15 })
							}),
							/* @__PURE__ */ jsxs("span", {
								className: "w-12 text-center text-xs font-semibold tabular-nums text-slate-600",
								children: [Math.round(zoom * 100), "%"]
							}),
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: onZoomIn,
								"aria-label": "Zoom in",
								className: "grid h-full w-8 place-items-center rounded-r-lg text-slate-600 hover:text-brand-secondary",
								children: /* @__PURE__ */ jsx(ZoomIn, { size: 15 })
							})
						]
					}),
					moreMenu
				]
			})
		]
	});
}
// resources/js/hooks/use-pdf-document-editor.ts
var DRAFT_KEY = "benchly:create-pdf-draft";
function loadDraft(limits) {
	if (typeof window === "undefined") return null;
	try {
		const raw = window.localStorage.getItem(DRAFT_KEY);
		if (!raw) return null;
		const candidate = JSON.parse(raw).document;
		if (!candidate || !Array.isArray(candidate.pages) || candidate.pages.length === 0) return null;
		const pageSize = limits.pageSizes.some((size) => size.id === candidate.pageSize) ? candidate.pageSize : limits.pageSizes[0]?.id ?? "a4";
		const orientation = candidate.orientation === "landscape" ? "landscape" : "portrait";
		const pages = candidate.pages.slice(0, limits.maxPages).map((page) => ({
			id: newId(),
			elements: (Array.isArray(page.elements) ? page.elements : []).filter((element) => element && element.type !== "image").slice(0, limits.maxElementsPerPage).map((element) => ({
				...element,
				id: newId()
			}))
		}));
		const documentName = String(candidate.name ?? "Untitled document").slice(0, limits.maxNameLength);
		return pages.some((page) => page.elements.length > 0) || documentName !== "Untitled document" ? {
			name: documentName,
			pageSize,
			orientation,
			pages: pages.length > 0 ? pages : [{
				id: newId(),
				elements: []
			}]
		} : null;
	} catch {
		return null;
	}
}
function usePdfDocumentEditor(limits) {
	const [restoredDraft] = useState(() => loadDraft(limits));
	const [document, setDocument] = useState(() => restoredDraft ?? createPdfDocument(limits));
	const [images, setImages] = useState([]);
	const [selection, setSelection] = useState(null);
	const [editingId, setEditingId] = useState(null);
	const [zoom, setZoom] = useState(1);
	const [draftRestored, setDraftRestored] = useState(Boolean(restoredDraft));
	const [dirty, setDirty] = useState(false);
	const [historyVersion, setHistoryVersion] = useState(0);
	const documentRef = useRef(document);
	const imagesRef = useRef(images);
	const past = useRef([]);
	const future = useRef([]);
	const transaction = useRef(null);
	useEffect(() => {
		documentRef.current = document;
	}, [document]);
	useEffect(() => {
		imagesRef.current = images;
	}, [images]);
	useEffect(() => {
		if (!dirty) return;
		const timer = window.setTimeout(() => {
			try {
				window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ document }));
			} catch {}
		}, 600);
		return () => window.clearTimeout(timer);
	}, [dirty, document]);
	const apply = useCallback((next, record = true) => {
		if (record) {
			past.current = [...past.current.slice(-49), documentRef.current];
			future.current = [];
			setHistoryVersion((version) => version + 1);
			setDirty(true);
		}
		documentRef.current = next;
		setDocument(next);
	}, []);
	const beginTransaction = useCallback(() => {
		if (transaction.current === null) transaction.current = documentRef.current;
	}, []);
	const endTransaction = useCallback(() => {
		const start = transaction.current;
		transaction.current = null;
		if (start === null || JSON.stringify(start) === JSON.stringify(documentRef.current)) return;
		past.current = [...past.current.slice(-49), start];
		future.current = [];
		setHistoryVersion((version) => version + 1);
	}, []);
	const updateTransient = useCallback((updater) => {
		const next = updater(documentRef.current);
		documentRef.current = next;
		setDocument(next);
		setDirty(true);
	}, []);
	const dimensions = pageDimensions(document, limits);
	const selectedElement = selection ? document.pages[selection.pageIndex]?.elements.find((element) => element.id === selection.elementId) ?? null : null;
	const resize = useCallback((pageSize, orientation) => {
		const next = {
			...documentRef.current,
			pageSize,
			orientation
		};
		const nextDimensions = pageDimensions(next, limits);
		apply({
			...next,
			pages: next.pages.map((page) => ({
				...page,
				elements: page.elements.map((element) => clampElement(element, nextDimensions.width, nextDimensions.height))
			}))
		});
	}, [apply, limits]);
	const setName = useCallback((name) => {
		apply({
			...documentRef.current,
			name: name.slice(0, limits.maxNameLength)
		});
	}, [apply, limits]);
	const addPage = useCallback(() => {
		if (documentRef.current.pages.length >= limits.maxPages) return -1;
		const pages = [...documentRef.current.pages, {
			id: newId(),
			elements: []
		}];
		apply({
			...documentRef.current,
			pages
		});
		setSelection(null);
		return pages.length - 1;
	}, [apply, limits]);
	const duplicatePage = useCallback((index) => {
		const current = documentRef.current;
		const page = current.pages[index];
		if (!page || current.pages.length >= limits.maxPages) return -1;
		const copy = {
			id: newId(),
			elements: page.elements.map((element) => ({
				...element,
				id: newId()
			}))
		};
		const pages = [...current.pages];
		pages.splice(index + 1, 0, copy);
		apply({
			...current,
			pages
		});
		setSelection(null);
		return index + 1;
	}, [apply, limits]);
	const deletePage = useCallback((index) => {
		const current = documentRef.current;
		if (!current.pages[index]) return;
		const pages = current.pages.length === 1 ? [{
			id: current.pages[0].id,
			elements: []
		}] : current.pages.filter((_, position) => position !== index);
		apply({
			...current,
			pages
		});
		setSelection(null);
		setEditingId(null);
	}, [apply]);
	const movePage = useCallback((from, to) => {
		const current = documentRef.current;
		if (from === to || from < 0 || to < 0 || from >= current.pages.length || to >= current.pages.length) return;
		const pages = [...current.pages];
		const [page] = pages.splice(from, 1);
		pages.splice(to, 0, page);
		apply({
			...current,
			pages
		});
		setSelection(null);
	}, [apply]);
	const applyLayout = useCallback((layoutId, pageIndex) => {
		const layout = PDF_LAYOUTS.find((candidate) => candidate.id === layoutId);
		const current = documentRef.current;
		if (!layout || !current.pages[pageIndex]) return;
		const nextDimensions = pageDimensions(current, limits);
		const elements = layout.build(nextDimensions.width, nextDimensions.height, limits).slice(0, limits.maxElementsPerPage).map((element) => clampElement(element, nextDimensions.width, nextDimensions.height));
		const pages = current.pages.map((page, index) => index === pageIndex ? {
			...page,
			elements
		} : page);
		apply({
			...current,
			pages
		});
		setSelection(null);
		setEditingId(null);
	}, [apply, limits]);
	const addElement = useCallback((type, pageIndex, asset, imageIndex) => {
		const current = documentRef.current;
		const page = current.pages[pageIndex] ?? current.pages[0];
		if (!page) return null;
		const resolvedIndex = current.pages.indexOf(page);
		const totalElements = current.pages.flatMap((candidate) => candidate.elements).length;
		if (page.elements.length >= limits.maxElementsPerPage || totalElements >= limits.maxElements) return null;
		const element = createElement(type, dimensions.width, dimensions.height, limits, page.elements.length, asset, imageIndex);
		const pages = current.pages.map((candidate, index) => index === resolvedIndex ? {
			...candidate,
			elements: [...candidate.elements, element]
		} : candidate);
		apply({
			...current,
			pages
		});
		setSelection({
			pageIndex: resolvedIndex,
			elementId: element.id
		});
		setEditingId(type === "text" ? element.id : null);
		return element;
	}, [
		apply,
		dimensions,
		limits
	]);
	const updateElement = useCallback((pageIndex, elementId, patch, record = true) => {
		const current = documentRef.current;
		const nextDimensions = pageDimensions(current, limits);
		const pages = current.pages.map((page, index) => {
			if (index !== pageIndex) return page;
			return {
				...page,
				elements: page.elements.map((element) => element.id === elementId ? clampElement({
					...element,
					...patch
				}, nextDimensions.width, nextDimensions.height) : element)
			};
		});
		if (record) apply({
			...current,
			pages
		});
		else updateTransient((document) => ({
			...document,
			pages
		}));
	}, [
		apply,
		limits,
		updateTransient
	]);
	const removeElement = useCallback((pageIndex, elementId) => {
		const current = documentRef.current;
		apply({
			...current,
			pages: current.pages.map((page, index) => index === pageIndex ? {
				...page,
				elements: page.elements.filter((element) => element.id !== elementId)
			} : page)
		});
		setSelection(null);
		setEditingId(null);
	}, [apply]);
	const moveLayer = useCallback((direction) => {
		if (!selection) return;
		const current = documentRef.current;
		const pages = current.pages.map((page, index) => {
			if (index !== selection.pageIndex) return page;
			const position = page.elements.findIndex((element) => element.id === selection.elementId);
			const target = direction === "forward" ? position + 1 : position - 1;
			if (position < 0 || target < 0 || target >= page.elements.length) return page;
			const elements = [...page.elements];
			[elements[position], elements[target]] = [elements[target], elements[position]];
			return {
				...page,
				elements
			};
		});
		apply({
			...current,
			pages
		});
	}, [apply, selection]);
	const undo = useCallback(() => {
		const previous = past.current.pop();
		if (!previous) return;
		future.current.push(documentRef.current);
		documentRef.current = previous;
		setDocument(previous);
		setSelection(null);
		setEditingId(null);
		setHistoryVersion((version) => version + 1);
	}, []);
	const redo = useCallback(() => {
		const next = future.current.pop();
		if (!next) return;
		past.current.push(documentRef.current);
		documentRef.current = next;
		setDocument(next);
		setSelection(null);
		setEditingId(null);
		setHistoryVersion((version) => version + 1);
	}, []);
	const addImage = useCallback(async (file) => {
		if (imagesRef.current.length >= limits.maxImages) throw new Error(`You can add up to ${limits.maxImages} images.`);
		if (file.size > limits.maxImageSizeBytes) throw new Error(`Each image must be ${Math.round(limits.maxImageSizeBytes / 1048576)} MB or smaller.`);
		if (!["image/jpeg", "image/png"].includes(file.type)) throw new Error("Use JPEG or PNG images only.");
		const url = URL.createObjectURL(file);
		try {
			const source = await new Promise((resolve, reject) => {
				const image = new window.Image();
				image.onload = () => resolve(image);
				image.onerror = () => reject(/* @__PURE__ */ new Error("That image could not be read."));
				image.src = url;
			});
			if (source.naturalWidth * source.naturalHeight > limits.maxImagePixels) throw new Error("That image is too large to process safely.");
			const asset = {
				file,
				url,
				width: source.naturalWidth,
				height: source.naturalHeight
			};
			const index = imagesRef.current.length;
			const next = [...imagesRef.current, asset];
			imagesRef.current = next;
			setImages(next);
			return {
				asset,
				index
			};
		} catch (error) {
			URL.revokeObjectURL(url);
			throw error instanceof Error ? error : /* @__PURE__ */ new Error("That image could not be read.");
		}
	}, [limits]);
	const reset = useCallback(() => {
		images.forEach((image) => URL.revokeObjectURL(image.url));
		imagesRef.current = [];
		past.current = [];
		future.current = [];
		transaction.current = null;
		setImages([]);
		setSelection(null);
		setEditingId(null);
		setZoom(1);
		setDraftRestored(false);
		setDirty(false);
		setHistoryVersion((version) => version + 1);
		apply(createPdfDocument(limits), false);
		try {
			window.localStorage.removeItem(DRAFT_KEY);
		} catch {}
	}, [
		apply,
		images,
		limits
	]);
	const discardDraft = useCallback(() => {
		setDraftRestored(false);
		try {
			window.localStorage.removeItem(DRAFT_KEY);
		} catch {}
	}, []);
	const select = useCallback((next) => {
		setSelection(next);
		if (!next || next.elementId !== editingId) setEditingId(null);
	}, [editingId]);
	const zoomIn = useCallback(() => setZoom((value) => Math.min(2, Math.round((value + .1) * 10) / 10)), []);
	const zoomOut = useCallback(() => setZoom((value) => Math.max(.5, Math.round((value - .1) * 10) / 10)), []);
	const fitZoom = useCallback(() => setZoom(1), []);
	return {
		document,
		images,
		selection,
		selectedElement,
		editingId,
		zoom,
		dimensions,
		draftRestored,
		canUndo: past.current.length > 0,
		canRedo: future.current.length > 0,
		historyVersion,
		setName,
		setPageSize: (pageSize) => resize(pageSize, documentRef.current.orientation),
		setOrientation: (orientation) => resize(documentRef.current.pageSize, orientation),
		addPage,
		duplicatePage,
		deletePage,
		movePage,
		applyLayout,
		addElement,
		updateElement,
		updateTransient,
		removeElement,
		moveLayer,
		beginTransaction,
		endTransaction,
		addImage,
		undo,
		redo,
		reset,
		discardDraft,
		select,
		setEditingId,
		zoomIn,
		zoomOut,
		fitZoom
	};
}
// resources/js/pages/tools/pdf/create.tsx
function CreatePdf({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const editor = usePdfDocumentEditor(limits);
	const form = useForm({
		document: "",
		images: []
	});
	const [activePage, setActivePage] = useState(0);
	const [snapEnabled, setSnapEnabled] = useState(true);
	const [result, setResult] = useState(flash?.createPdfResult ?? null);
	const [errors, setErrors] = useState([]);
	const [stage, setStage] = useState("idle");
	const [hostWidth, setHostWidth] = useState(0);
	const imageInput = useRef(null);
	const canvasHost = useRef(null);
	const keyboard = useRef(() => {});
	const pageWidth = editor.dimensions.width;
	const pageHeight = editor.dimensions.height;
	const scale = Math.max(.3, Math.min((hostWidth > 0 ? hostWidth - 56 : 620) / pageWidth, 1.15)) * editor.zoom;
	const selection = editor.selection;
	const selectedElement = editor.selectedElement;
	const elementCount = editor.document.pages.flatMap((page) => page.elements).length;
	const interstitialVisible = !result && elementCount > 0 && stage === "idle" && !form.processing && !selection && !editor.editingId;
	useEffect(() => track("tool_viewed", { tool: "create-pdf" }), []);
	useEffect(() => {
		if (flash?.createPdfResult) setResult(flash.createPdfResult);
	}, [flash?.createPdfResult]);
	useEffect(() => {
		if (selection) setActivePage(selection.pageIndex);
	}, [selection]);
	useEffect(() => {
		const element = canvasHost.current;
		if (!element) return;
		const observer = new ResizeObserver((entries) => setHostWidth(entries[0]?.contentRect.width ?? 0));
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	keyboard.current = (event) => {
		const target = event.target;
		if (target && (target.isContentEditable || [
			"INPUT",
			"TEXTAREA",
			"SELECT"
		].includes(target.tagName))) return;
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
			event.preventDefault();
			if (event.shiftKey) editor.redo();
			else editor.undo();
			return;
		}
		if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "y") {
			event.preventDefault();
			editor.redo();
			return;
		}
		if (event.key === "Escape") {
			editor.setEditingId(null);
			editor.select(null);
			return;
		}
		if (!selection) return;
		if (event.key === "Delete" || event.key === "Backspace") {
			event.preventDefault();
			editor.removeElement(selection.pageIndex, selection.elementId);
			return;
		}
		if (!selectedElement) return;
		const amount = event.shiftKey ? 10 : 1;
		const delta = {
			ArrowLeft: { x: selectedElement.x - amount },
			ArrowRight: { x: selectedElement.x + amount },
			ArrowUp: { y: selectedElement.y - amount },
			ArrowDown: { y: selectedElement.y + amount }
		}[event.key];
		if (delta) {
			event.preventDefault();
			editor.updateElement(selection.pageIndex, selection.elementId, delta);
		}
	};
	useEffect(() => {
		const handler = (event) => keyboard.current(event);
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, []);
	const clearErrors = () => {
		setErrors([]);
		form.clearErrors();
	};
	const addElement = (type) => {
		clearErrors();
		if (!editor.addElement(type, activePage)) {
			setErrors(["This page has reached the element limit."]);
			return;
		}
		setActivePage(activePage);
	};
	const addImages = async (files) => {
		clearErrors();
		for (const file of files) try {
			const { asset, index } = await editor.addImage(file);
			if (!editor.addElement("image", activePage, asset, index)) {
				setErrors(["This page has reached the element limit."]);
				break;
			}
		} catch (error) {
			setErrors((current) => Array.from(/* @__PURE__ */ new Set([...current, error instanceof Error ? error.message : "That image could not be added."])));
		}
	};
	const choosePage = (index) => {
		setActivePage(index);
		editor.select(null);
	};
	const addPage = () => {
		const index = editor.addPage();
		if (index < 0) {
			setErrors([`You can have up to ${limits.maxPages} pages.`]);
			return;
		}
		setActivePage(index);
	};
	const duplicatePage = (index) => {
		const next = editor.duplicatePage(index);
		if (next < 0) {
			setErrors([`You can have up to ${limits.maxPages} pages.`]);
			return;
		}
		setActivePage(next);
	};
	const deletePage = (index) => {
		editor.deletePage(index);
		setActivePage(Math.max(0, activePage - 1));
	};
	const movePage = (from, to) => {
		editor.movePage(from, to);
		setActivePage(to);
	};
	const submit = (event) => {
		event.preventDefault();
		clearErrors();
		if (form.processing) return;
		const validation = validateDocument(editor.document, editor.images, limits);
		if (validation.length > 0) {
			setErrors(validation);
			return;
		}
		const document = JSON.stringify(toServerDocument(editor.document));
		if (new Blob([document]).size > limits.maxPayloadBytes) {
			setErrors(["The document is too large. Reduce its content and try again."]);
			return;
		}
		track("tool_started", {
			tool: "create-pdf",
			page_count: String(editor.document.pages.length),
			element_count: String(elementCount)
		});
		form.transform(() => ({
			document,
			images: editor.images.map((image) => image.file)
		}));
		form.post("/pdf/create", {
			forceFormData: true,
			preserveScroll: true,
			onStart: () => setStage("uploading"),
			onProgress: (progress) => {
				if ((progress?.percentage ?? 0) >= 100) setStage("processing");
			},
			onSuccess: (page) => {
				const value = page.props.flash?.createPdfResult;
				if (!value) {
					setErrors(["The server completed the request but did not return a PDF. Please try again."]);
					track("tool_failed", {
						tool: "create-pdf",
						failure_category: "missing_result"
					});
					return;
				}
				setResult(value);
				editor.discardDraft();
				track("tool_completed", {
					tool: "create-pdf",
					page_count: String(value.pageCount),
					element_count: String(value.elementCount),
					image_count: String(value.imageCount)
				});
			},
			onError: (value) => {
				const messages = Object.values(value).filter((message) => typeof message === "string");
				setErrors(messages.length > 0 ? Array.from(new Set(messages)) : ["We could not create this PDF. Please try again."]);
				track("tool_failed", {
					tool: "create-pdf",
					failure_category: "validation_or_processing"
				});
			},
			onFinish: () => setStage("idle")
		});
	};
	const reset = () => {
		editor.reset();
		form.reset();
		form.clearErrors();
		setResult(null);
		setErrors([]);
		setStage("idle");
		setActivePage(0);
	};
	const submitLabel = stage === "processing" ? "Creating PDF…" : stage === "uploading" ? "Uploading…" : "Download PDF";
	const dialogResult = result ? {
		filename: result.filename,
		size: result.fileSize,
		metrics: [
			{
				label: "Pages",
				value: String(result.pageCount)
			},
			{
				label: "Elements",
				value: String(result.elementCount)
			},
			{
				label: "Images",
				value: String(result.imageCount)
			}
		],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download PDF",
		expiresAt: result.expiresAt
	} : null;
	const download = (event) => {
		event.preventDefault();
		track("download_started", { tool: "create-pdf" });
		if (result) {
			const link = document.createElement("a");
			link.href = result.downloadUrl;
			link.rel = "noopener";
			document.body.appendChild(link);
			link.click();
			link.remove();
		}
	};
	const actionButton = /* @__PURE__ */ jsxs("button", {
		type: "submit",
		form: "create-pdf-form",
		disabled: form.processing,
		"aria-label": submitLabel,
		className: "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full bg-brand-secondary px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: [/* @__PURE__ */ jsx(Download, {
			"aria-hidden": "true",
			size: 15
		}), /* @__PURE__ */ jsx("span", {
			className: "hidden sm:inline",
			children: submitLabel
		})]
	});
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx("input", {
				ref: imageInput,
				type: "file",
				accept: "image/jpeg,image/png,.jpg,.jpeg,.png",
				multiple: true,
				className: "sr-only",
				tabIndex: -1,
				"aria-hidden": "true",
				onChange: (event) => {
					const files = Array.from(event.target.files ?? []);
					event.target.value = "";
					addImages(files);
				}
			}),
			/* @__PURE__ */ jsx(ToolWorkbench, {
				title: tool.name,
				description: "Create a new PDF from a blank canvas with text, shapes, images, highlights and multiple pages.",
				ads,
				actions: result ? void 0 : /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: reset,
						"aria-label": "Reset document",
						className: "inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-white px-3 text-sm font-semibold text-slate-700 transition-colors hover:text-brand-secondary sm:px-4",
						children: [/* @__PURE__ */ jsx(RotateCcw, {
							"aria-hidden": "true",
							size: 15
						}), /* @__PURE__ */ jsx("span", {
							className: "hidden sm:inline",
							children: "Reset"
						})]
					}), actionButton]
				}),
				toolbar: result ? void 0 : /* @__PURE__ */ jsx(CreatePdfToolbar, {
					canUndo: editor.canUndo,
					canRedo: editor.canRedo,
					hasSelection: Boolean(selectedElement),
					zoom: editor.zoom,
					elementCount,
					snapEnabled,
					onAddElement: addElement,
					onAddImage: () => imageInput.current?.click(),
					onUndo: editor.undo,
					onRedo: editor.redo,
					onZoomIn: editor.zoomIn,
					onZoomOut: editor.zoomOut,
					onFit: editor.fitZoom,
					onDelete: () => {
						if (selection) editor.removeElement(selection.pageIndex, selection.elementId);
					},
					onApplyLayout: (layout) => editor.applyLayout(layout, activePage),
					onToggleSnap: () => setSnapEnabled((value) => !value)
				}),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("div", {
					className: "grid gap-5 sm:grid-cols-2",
					children: [/* @__PURE__ */ jsxs("section", {
						className: "rounded-lg bg-brand-soft p-5",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "font-semibold",
							children: "How to create a PDF"
						}), /* @__PURE__ */ jsxs("ol", {
							className: "mt-2 list-decimal space-y-1 pl-5 text-sm leading-6 text-slate-600",
							children: [
								/* @__PURE__ */ jsx("li", { children: "Start with a blank page or add more pages." }),
								/* @__PURE__ */ jsx("li", { children: "Add text, shapes, images, highlights or a checkmark." }),
								/* @__PURE__ */ jsx("li", { children: "Drag and resize elements to lay out the document." }),
								/* @__PURE__ */ jsx("li", { children: "Download your finished PDF." })
							]
						})]
					}), /* @__PURE__ */ jsxs("section", {
						className: "rounded-lg bg-emerald-50 p-5",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "font-semibold",
							children: "Private by design"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm leading-6 text-slate-600",
							children: "The document and images are uploaded only when you download. Nothing is uploaded while you edit."
						})]
					})]
				}), /* @__PURE__ */ jsx(ToolFaq, { faqs: [
					{
						question: "Is there a page limit?",
						answer: `Yes. A document can contain up to ${limits.maxPages} pages in one export.`
					},
					{
						question: "Can I add images to a page?",
						answer: "Yes. Add a JPG or PNG image to any page, then drag and resize it. Images are checked before the PDF is created."
					},
					{
						question: "Is my document uploaded while I edit?",
						answer: "No. Editing happens in your browser. The document and images are uploaded only when you choose to create the PDF."
					},
					{
						question: "When are my files deleted?",
						answer: `Uploaded images and the generated PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
					},
					{
						question: "Can I move an element to another page?",
						answer: "Yes. Select the element and move it to another page. You can also copy it and paste it onto a different page."
					}
				] })] }),
				related: relatedTools.length > 0 ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("h2", {
					className: "text-2xl font-bold",
					children: "Related tools"
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-5",
					children: /* @__PURE__ */ jsx(ToolGrid, { tools: relatedTools })
				})] }) : void 0,
				toolbarScroll: false,
				children: result ? /* @__PURE__ */ jsx(ToolProgressPanel, {
					toolId: "create-pdf",
					open: Boolean(result),
					label: "Creating PDF",
					steps: [],
					showSteps: false,
					stage: "idle",
					progress: null,
					summary: result ? `${result.pageCount} pages · ${formatFileSize(result.fileSize)}` : "Preparing your PDF",
					result: dialogResult,
					errors: [],
					ttlMinutes: limits.ttlMinutes,
					onClose: reset,
					onDownload: download,
					actions: /* @__PURE__ */ jsx(FileWorkflowActions, {
						file: null,
						sourceFormat: null,
						manifest: fileActionManifest,
						currentToolId: "create-pdf",
						layout: "stacked",
						startAgainLabel: "Create another PDF",
						onStartAgain: reset
					}),
					readyTitle: "Your PDF is ready"
				}) : /* @__PURE__ */ jsxs("form", {
					id: "create-pdf-form",
					onSubmit: submit,
					"data-tool-upload": true,
					tabIndex: -1,
					className: "outline-none",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "rounded-xl border bg-white px-4 py-3",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ jsx(PencilLine, {
										"aria-hidden": "true",
										size: 16,
										className: "shrink-0 text-brand-secondary"
									}),
									/* @__PURE__ */ jsx("label", {
										htmlFor: "document-name",
										className: "sr-only",
										children: "Document name"
									}),
									/* @__PURE__ */ jsx("input", {
										id: "document-name",
										value: editor.document.name,
										maxLength: limits.maxNameLength,
										onChange: (event) => editor.setName(event.target.value),
										className: "min-w-0 flex-1 border-0 border-b border-transparent bg-transparent px-0 py-1 text-lg font-bold text-brand-strong outline-none focus:border-brand-secondary"
									}),
									/* @__PURE__ */ jsxs("span", {
										className: "hidden shrink-0 text-xs font-medium text-slate-500 sm:inline",
										children: [
											editor.document.pages.length,
											" ",
											editor.document.pages.length === 1 ? "page" : "pages",
											" · ",
											elementCount,
											" ",
											elementCount === 1 ? "element" : "elements"
										]
									})
								]
							}), editor.draftRestored && /* @__PURE__ */ jsxs("div", {
								className: "mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800",
								children: [/* @__PURE__ */ jsx("span", {
									className: "flex-1",
									children: "Draft restored from this device. Images are not restored; re-add them if needed."
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: editor.discardDraft,
									className: "rounded-md p-1 hover:bg-amber-100",
									"aria-label": "Dismiss draft notice",
									children: /* @__PURE__ */ jsx(X, { size: 14 })
								})]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-4 lg:grid-cols-[104px_minmax(0,1fr)] xl:grid-cols-[104px_minmax(0,1fr)_288px]",
							children: [
								/* @__PURE__ */ jsx(CreatePdfPageRail, {
									document: editor.document,
									pageWidth,
									pageHeight,
									images: editor.images,
									activePage,
									maxPages: limits.maxPages,
									onSelectPage: choosePage,
									onAddPage: addPage,
									onDuplicatePage: duplicatePage,
									onDeletePage: deletePage,
									onMovePage: movePage
								}),
								/* @__PURE__ */ jsxs("div", {
									ref: canvasHost,
									className: "min-w-0 overflow-auto rounded-xl border bg-slate-100 p-3 sm:p-4",
									children: [/* @__PURE__ */ jsx(CreatePdfCanvas, {
										document: editor.document,
										pageIndex: activePage,
										pageWidth,
										pageHeight,
										scale,
										selection,
										editingId: editor.editingId,
										images: editor.images,
										snapEnabled,
										onSelect: editor.select,
										onBeginTransaction: editor.beginTransaction,
										onEndTransaction: editor.endTransaction,
										onUpdate: editor.updateElement,
										onEdit: editor.setEditingId,
										onEditingDone: () => {
											editor.endTransaction();
											editor.setEditingId(null);
										}
									}), /* @__PURE__ */ jsx("p", {
										className: "mt-3 text-center text-xs text-slate-500",
										children: "Click to select · drag to move · double-click text to edit · rulers and snap guides help with alignment"
									})]
								}),
								/* @__PURE__ */ jsx(CreatePdfInspector, {
									element: selectedElement,
									pageIndex: activePage,
									document: editor.document,
									limits,
									onUpdate: (patch) => {
										if (selection) editor.updateElement(selection.pageIndex, selection.elementId, patch);
									},
									onRemove: () => {
										if (selection) editor.removeElement(selection.pageIndex, selection.elementId);
									},
									onLayer: editor.moveLayer,
									onPageSize: editor.setPageSize,
									onOrientation: editor.setOrientation
								})
							]
						}),
						errors.length > 0 && /* @__PURE__ */ jsxs("div", {
							role: "alert",
							"aria-live": "assertive",
							className: "mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold",
								children: "The PDF was not created."
							}), /* @__PURE__ */ jsx("ul", {
								className: "mt-1 list-disc space-y-1 pl-5",
								children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
							})]
						}),
						stage === "uploading" && form.progress && /* @__PURE__ */ jsxs(Progress, {
							value: form.progress.percentage ?? 0,
							className: "mt-4 w-full",
							children: [/* @__PURE__ */ jsx(ProgressLabel, { children: "Upload progress" }), /* @__PURE__ */ jsx(ProgressValue, {})]
						}),
						stage === "processing" && /* @__PURE__ */ jsx("p", {
							role: "status",
							"aria-live": "polite",
							className: "mt-4 text-center text-sm font-semibold text-slate-600",
							children: "Creating your PDF…"
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-6 flex flex-col items-center gap-3",
							children: [/* @__PURE__ */ jsxs("button", {
								type: "submit",
								form: "create-pdf-form",
								disabled: form.processing,
								className: "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden",
								children: [/* @__PURE__ */ jsx(Download, {
									"aria-hidden": "true",
									size: 17
								}), submitLabel]
							}), /* @__PURE__ */ jsxs("p", {
								className: "text-center text-xs text-slate-400",
								children: [
									"Generated PDFs use Helvetica-compatible fonts and printable Latin-1 text. Images are uploaded only on download",
									editor.images.length > 0 ? ` · ${formatFileSize(editor.images.reduce((total, image) => total + image.file.size, 0))}` : "",
									"."
								]
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ jsx(FloatingInterstitial, {
				placement: "tool-interstitial",
				config: ads,
				visible: interstitialVisible
			})
		]
	});
}
export { CreatePdf as default };
