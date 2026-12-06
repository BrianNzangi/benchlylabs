import { useEffect, useRef, useState } from "react";
import { useForm } from "@inertiajs/react";
import { D as ChevronRight, E as ChevronLeft, In as cn, Nn as X, T as ChevronDown, Xt as Plus, it as GripVertical, mt as ImagePlus, o as ArrowDownUp, wn as Trash2 } from "./theme-toggle-BktovN-m.js";
import { _ as FloatingInterstitial, a as ToolToolbarStat, d as ToolHowTo, f as ToolLimits, g as FileWorkflowActions, h as ToolWhatItDoes, m as ToolUses, o as ToolProgressPanel, p as ToolSupportingShell, r as ToolToolbarButton, t as ToolWorkbench, u as ToolFaq } from "./tool-workbench-BqjHlWB5.js";
import { t as FileDropZone } from "./file-drop-zone-CUxa5uPP.js";
import { t as FileWorkflowHandoff } from "./file-workflow-handoff-WsMgGK_x.js";
import { s as track, t as formatFileSize } from "./format-file-size-B7aH7NLk.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { a as ToolSettingsSection, i as ToolSelectField, o as ToolSummaryLine, r as ToolOptionCards } from "./tool-settings-GEfU9vum.js";
import { t as ToolGrid } from "./tool-grid-BS9eztXg.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as SeoHead } from "./seo-head-BU9VdpUR.js";
import { t as AppLayout } from "./app-layout-G3mmskdT.js";
// resources/js/components/tools/pdf/jpg-image-grid.tsx
function JpgImageGrid({ items, disabled = false, onMove, onRemove, onAdd, addLabel = "Add more images" }) {
	return /* @__PURE__ */ jsxs("ul", {
		className: "flex flex-wrap gap-3",
		children: [items.map((item, index) => /* @__PURE__ */ jsx(JpgImageCard, {
			item,
			index,
			total: items.length,
			disabled,
			onMove,
			onRemove
		}, item.id)), onAdd && /* @__PURE__ */ jsx("li", {
			className: "w-40 sm:w-44",
			children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: onAdd,
				disabled,
				className: "flex aspect-[3/4] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-3 text-center text-sm font-semibold text-slate-500 transition-colors hover:border-brand-secondary hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40",
				children: [/* @__PURE__ */ jsx(ImagePlus, {
					"aria-hidden": "true",
					size: 26
				}), addLabel]
			})
		})]
	});
}
function JpgImageCard({ item, index, total, disabled, onMove, onRemove }) {
	const [dragging, setDragging] = useState(false);
	const [measured, setMeasured] = useState(null);
	const dimensions = item.width && item.height ? `${item.width} × ${item.height}` : measured ? `${measured.width} × ${measured.height}` : item.detail ?? null;
	return /* @__PURE__ */ jsxs("li", {
		draggable: !disabled,
		onDragStart: (event) => {
			event.dataTransfer.setData("text/plain", String(index));
			event.dataTransfer.effectAllowed = "move";
			setDragging(true);
		},
		onDragEnd: () => setDragging(false),
		onDragOver: (event) => event.preventDefault(),
		onDrop: (event) => {
			event.preventDefault();
			const payload = event.dataTransfer.getData("text/plain");
			if (payload === "") return;
			const from = Number(payload);
			if (Number.isInteger(from) && from >= 0) onMove(from, index);
		},
		className: cn("group flex w-40 flex-col rounded-xl border bg-white p-2.5 transition sm:w-44", dragging && "opacity-60 ring-2 ring-brand-secondary"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-1",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white",
					children: [/* @__PURE__ */ jsx(GripVertical, {
						"aria-hidden": "true",
						size: 11,
						className: "-ml-0.5 opacity-60"
					}), index + 1]
				}), onRemove && /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled,
					onClick: () => onRemove(index),
					"aria-label": `Remove ${item.name}`,
					className: "grid size-7 place-items-center rounded-md text-slate-400 transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-40",
					children: /* @__PURE__ */ jsx(X, {
						"aria-hidden": "true",
						size: 15
					})
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-2 grid aspect-[3/4] place-items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50",
				children: item.previewUrl ? /* @__PURE__ */ jsx("img", {
					src: item.previewUrl,
					alt: `Preview of ${item.name}`,
					loading: "lazy",
					onLoad: (event) => setMeasured({
						width: event.currentTarget.naturalWidth,
						height: event.currentTarget.naturalHeight
					}),
					className: "h-full w-full object-contain"
				}) : /* @__PURE__ */ jsxs("span", {
					className: "grid place-items-center gap-1 text-center text-slate-400",
					children: [/* @__PURE__ */ jsx(ImagePlus, {
						"aria-hidden": "true",
						size: 24
					}), /* @__PURE__ */ jsx("span", {
						className: "text-[10px] font-semibold uppercase tracking-wide",
						children: item.detail ?? "Image"
					})]
				})
			}),
			/* @__PURE__ */ jsx("p", {
				className: "mt-2 truncate rounded-md bg-brand-soft px-2 py-1 text-center text-xs font-semibold text-brand-ink",
				title: item.name,
				children: item.name
			}),
			/* @__PURE__ */ jsxs("p", {
				className: "mt-1 text-center text-[11px] text-slate-500",
				children: [formatFileSize(item.fileSize), dimensions ? ` · ${dimensions}` : ""]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-2 flex items-center justify-between gap-1",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: disabled || index === 0,
						onClick: () => onMove(index, index - 1),
						"aria-label": `Move ${item.name} earlier`,
						className: "grid size-8 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30",
						children: /* @__PURE__ */ jsx(ChevronLeft, {
							"aria-hidden": "true",
							size: 17
						})
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "text-[10px] font-semibold uppercase tracking-wide text-slate-400",
						children: [
							index + 1,
							" of ",
							total
						]
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						disabled: disabled || index === total - 1,
						onClick: () => onMove(index, index + 1),
						"aria-label": `Move ${item.name} later`,
						className: "grid size-8 place-items-center rounded-md text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:pointer-events-none disabled:opacity-30",
						children: /* @__PURE__ */ jsx(ChevronRight, {
							"aria-hidden": "true",
							size: 17
						})
					})
				]
			})
		]
	});
}
// resources/js/pages/tools/pdf/from-jpg.tsx
var toolId = "jpg-to-pdf";
var sortOptions = [
	{
		value: "name-asc",
		label: "Name (A–Z)"
	},
	{
		value: "name-desc",
		label: "Name (Z–A)"
	},
	{
		value: "size-asc",
		label: "Size (smallest first)"
	},
	{
		value: "size-desc",
		label: "Size (largest first)"
	}
];
function FromJpg({ tool, relatedTools, seo, ads, limits, fileActionManifest, flash }) {
	const upload = useForm({ files: [] });
	const process = useForm({
		operation: "",
		capability: "",
		order: [],
		page_size: "fit",
		orientation: "auto"
	});
	const [inspection, setInspection] = useState(flash?.jpgToPdfInspection ?? null);
	const [result, setResult] = useState(flash?.jpgToPdfResult ?? null);
	const [errors, setErrors] = useState([]);
	const [stage, setStage] = useState("idle");
	const [progressOpen, setProgressOpen] = useState(false);
	const [sortOpen, setSortOpen] = useState(false);
	const [addMenuOpen, setAddMenuOpen] = useState(false);
	const fileInput = useRef(null);
	const objectUrls = useRef(/* @__PURE__ */ new Map());
	const files = upload.data.files;
	const total = inspection?.totalSize ?? files.reduce((sum, file) => sum + file.size, 0);
	const [previews, setPreviews] = useState({});
	const previewKey = (file) => `${file.name}-${file.size}-${file.lastModified}`;
	useEffect(() => {
		const next = {};
		const live = new Set(files);
		objectUrls.current.forEach((url, file) => {
			if (!live.has(file)) {
				URL.revokeObjectURL(url);
				objectUrls.current.delete(file);
			}
		});
		files.forEach((file) => {
			let url = objectUrls.current.get(file);
			if (!url) {
				url = URL.createObjectURL(file);
				objectUrls.current.set(file, url);
			}
			next[previewKey(file)] = url;
		});
		setPreviews(next);
	}, [files]);
	useEffect(() => () => {
		objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
		objectUrls.current.clear();
	}, []);
	useEffect(() => track("tool_viewed", { tool: "jpg_to_pdf" }), []);
	useEffect(() => {
		if (flash?.jpgToPdfInspection) {
			const value = flash.jpgToPdfInspection;
			setInspection(value);
			process.setData({
				operation: value.operation,
				capability: value.capability,
				order: value.images.map((image) => image.id),
				page_size: "fit",
				orientation: "auto"
			});
		}
	}, [flash?.jpgToPdfInspection]);
	useEffect(() => {
		const value = flash?.jpgToPdfResult;
		if (value) {
			setResult(value);
			setProgressOpen(true);
		}
	}, [flash?.jpgToPdfResult]);
	const clearErrors = () => {
		setErrors([]);
		upload.clearErrors();
		process.clearErrors();
	};
	const addFiles = (incoming) => {
		clearErrors();
		setResult(null);
		if (incoming.find((file) => file.type !== "image/jpeg" || !/^.+\.jpe?g$/i.test(file.name))) return setErrors(["Please choose JPG or JPEG files only."]);
		if (incoming.some((file) => file.size > limits.maxFileSizeBytes)) return setErrors([`Each JPG must be ${formatFileSize(limits.maxFileSizeBytes)} or smaller.`]);
		const next = [...files, ...incoming];
		if (next.length > limits.maxImages) return setErrors([`You can convert up to ${limits.maxImages} images at once.`]);
		if (next.reduce((sum, file) => sum + file.size, 0) > limits.maxOperationSizeBytes) return setErrors([`The combined size must not exceed ${formatFileSize(limits.maxOperationSizeBytes)}.`]);
		upload.setData("files", next);
	};
	const moveFiles = (from, to) => {
		if (from === to || from < 0 || to < 0) return;
		const next = [...files];
		const [item] = next.splice(from, 1);
		next.splice(to, 0, item);
		upload.setData("files", next);
	};
	const moveImages = (from, to) => {
		if (!inspection || from === to || from < 0 || to < 0) return;
		const images = [...inspection.images];
		const [item] = images.splice(from, 1);
		images.splice(to, 0, item);
		setInspection({
			...inspection,
			images
		});
		process.setData("order", images.map((image) => image.id));
	};
	const inspect = (event) => {
		event.preventDefault();
		clearErrors();
		setProgressOpen(true);
		setStage("uploading");
		track("tool_started", {
			tool: "jpg_to_pdf",
			image_count: String(files.length)
		});
		upload.post("/pdf/from-jpg/inspect", {
			forceFormData: true,
			preserveScroll: true,
			onStart: () => setStage("uploading"),
			onSuccess: () => setProgressOpen(false),
			onError: (value) => {
				setErrors(Array.from(new Set(Object.values(value).filter((item) => typeof item === "string"))));
				track("tool_failed", { tool: "jpg_to_pdf" });
			},
			onFinish: () => setStage("idle")
		});
	};
	const convert = (event) => {
		event.preventDefault();
		clearErrors();
		setProgressOpen(true);
		setStage("processing");
		process.post("/pdf/from-jpg/process", {
			preserveScroll: true,
			onStart: () => setStage("processing"),
			onSuccess: (page) => {
				const value = page.props.flash?.jpgToPdfResult;
				if (value) {
					setResult(value);
					track("tool_completed", {
						tool: "jpg_to_pdf",
						image_count: String(value.pageCount),
						page_size: process.data.page_size,
						orientation: process.data.page_size === "fit" ? "auto" : process.data.orientation
					});
				}
			},
			onError: (value) => {
				setErrors(Array.from(new Set(Object.values(value).filter((item) => typeof item === "string"))));
				track("tool_failed", { tool: "jpg_to_pdf" });
			},
			onFinish: () => setStage("idle")
		});
	};
	const reset = () => {
		upload.reset();
		process.reset();
		upload.clearErrors();
		process.clearErrors();
		setInspection(null);
		setResult(null);
		setErrors([]);
		setStage("idle");
		setProgressOpen(false);
	};
	const closeDialog = () => {
		if (process.processing) return;
		if (result) {
			reset();
			return;
		}
		setProgressOpen(false);
	};
	const download = (event) => {
		event.preventDefault();
		track("download_started", { tool: "jpg_to_pdf" });
		if (result) {
			const link = document.createElement("a");
			link.href = result.downloadUrl;
			link.rel = "noopener";
			document.body.appendChild(link);
			link.click();
			link.remove();
		}
	};
	const openPicker = () => fileInput.current?.click();
	const clearFiles = () => {
		clearErrors();
		reset();
	};
	const submit = (event) => inspection ? convert(event) : inspect(event);
	const applySort = (value) => {
		clearErrors();
		const compare = (first, second) => {
			if (value === "name-asc") return first.name.localeCompare(second.name, void 0, {
				numeric: true,
				sensitivity: "base"
			});
			if (value === "name-desc") return second.name.localeCompare(first.name, void 0, {
				numeric: true,
				sensitivity: "base"
			});
			if (value === "size-asc") return first.fileSize - second.fileSize;
			return second.fileSize - first.fileSize;
		};
		if (inspection) {
			const images = [...inspection.images].sort(compare);
			setInspection({
				...inspection,
				images
			});
			process.setData("order", images.map((image) => image.id));
			return;
		}
		upload.setData("files", [...files].sort((first, second) => compare({
			name: first.name,
			fileSize: first.size
		}, {
			name: second.name,
			fileSize: second.size
		})));
	};
	const localItems = files.map((file, index) => ({
		id: `${file.name}-${file.size}-${file.lastModified}-${index}`,
		name: file.name,
		fileSize: file.size,
		previewUrl: previews[previewKey(file)]
	}));
	const localByKey = new Map(files.map((file) => [`${file.name}|${file.size}`, file]));
	const inspectedItems = inspection ? inspection.images.map((image) => {
		const local = localByKey.get(`${image.name}|${image.fileSize}`);
		return {
			id: image.id,
			name: image.name,
			fileSize: image.fileSize,
			width: image.width,
			height: image.height,
			previewUrl: local ? objectUrls.current.get(local) ?? null : null
		};
	}) : [];
	const itemCount = inspection ? inspection.images.length : files.length;
	const canSubmit = !process.processing && !upload.processing && itemCount > 0;
	const submitLabel = upload.processing ? "Uploading images…" : process.processing ? "Creating PDF…" : "Create PDF";
	const submitButton = /* @__PURE__ */ jsx("button", {
		type: "submit",
		form: "from-jpg-form",
		disabled: !canSubmit,
		className: "inline-flex min-h-10 items-center justify-center rounded-full bg-brand-secondary px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40 sm:px-5",
		children: submitLabel
	});
	const dialogResult = result ? {
		summary: `${result.pageCount} ${result.pageCount === 1 ? "page" : "pages"} · ${formatFileSize(result.fileSize)}`,
		filename: "images-to-pdf.pdf",
		size: result.fileSize,
		metrics: [{
			label: "Pages",
			value: String(result.pageCount)
		}],
		downloadUrl: result.downloadUrl,
		downloadLabel: "Download images-to-pdf.pdf",
		expiresAt: result.expiresAt
	} : null;
	const progressSummary = inspection ? `${inspection.images.length} images · ${formatFileSize(inspection.totalSize)}` : `${files.length} images · ${formatFileSize(total)}`;
	const interstitialVisible = itemCount > 0 && !result && stage === "idle" && !process.processing && !upload.processing;
	return /* @__PURE__ */ jsxs(AppLayout, {
		showHeader: false,
		children: [
			/* @__PURE__ */ jsx(SeoHead, { seo }),
			/* @__PURE__ */ jsx(FileWorkflowHandoff, {
				route: "/pdf/from-jpg",
				acceptedFormats: ["jpg"],
				acceptedTargets: ["pdf"],
				toolId,
				onClaim: (file) => addFiles([file])
			}),
			/* @__PURE__ */ jsx("input", {
				ref: fileInput,
				type: "file",
				accept: "image/jpeg,.jpg,.jpeg",
				multiple: true,
				className: "sr-only",
				tabIndex: -1,
				"aria-hidden": "true",
				onChange: (event) => {
					const incoming = Array.from(event.target.files ?? []);
					event.target.value = "";
					addFiles(incoming);
				}
			}),
			/* @__PURE__ */ jsx(ToolWorkbench, {
				title: tool.name,
				description: "Arrange JPG images in your preferred order and combine them into one PDF.",
				ads,
				actions: result ? void 0 : submitButton,
				toolbar: result ? void 0 : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "inline-flex h-9 shrink-0 items-center overflow-hidden rounded-lg border bg-white",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: openPicker,
							disabled: upload.processing || process.processing,
							className: "inline-flex h-full items-center gap-1.5 px-3 text-sm font-semibold text-brand-strong transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:cursor-not-allowed disabled:opacity-40",
							children: "Add images"
						}), /* @__PURE__ */ jsxs(Popover, {
							open: addMenuOpen,
							onOpenChange: setAddMenuOpen,
							children: [/* @__PURE__ */ jsx(PopoverTrigger, {
								asChild: true,
								children: /* @__PURE__ */ jsx("button", {
									type: "button",
									"aria-label": "More image options",
									className: "grid h-full w-8 place-items-center border-l text-slate-500 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-secondary disabled:opacity-40",
									disabled: upload.processing || process.processing,
									children: /* @__PURE__ */ jsx(ChevronDown, {
										"aria-hidden": "true",
										size: 15
									})
								})
							}), /* @__PURE__ */ jsxs(PopoverContent, {
								className: "w-60 p-1",
								align: "start",
								children: [
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => {
											setAddMenuOpen(false);
											openPicker();
										},
										className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
										children: [/* @__PURE__ */ jsx(Plus, {
											"aria-hidden": "true",
											size: 15
										}), "From your device"]
									}),
									/* @__PURE__ */ jsx("div", { className: "my-1 h-px bg-slate-200" }),
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => {
											setAddMenuOpen(false);
											clearFiles();
										},
										disabled: itemCount === 0 || upload.processing || process.processing,
										className: "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-red-600 transition-colors hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40",
										children: [/* @__PURE__ */ jsx(Trash2, {
											"aria-hidden": "true",
											size: 15
										}), "Remove all images"]
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ jsxs(Popover, {
						open: sortOpen,
						onOpenChange: setSortOpen,
						children: [/* @__PURE__ */ jsx(PopoverTrigger, {
							asChild: true,
							children: /* @__PURE__ */ jsx(ToolToolbarButton, {
								icon: /* @__PURE__ */ jsx(ArrowDownUp, {
									"aria-hidden": "true",
									size: 16
								}),
								disabled: upload.processing || process.processing || itemCount < 2,
								"aria-haspopup": "dialog",
								"aria-expanded": sortOpen,
								children: "Sort"
							})
						}), /* @__PURE__ */ jsxs(PopoverContent, {
							className: "w-56 p-1",
							align: "start",
							children: [/* @__PURE__ */ jsx("p", {
								className: "px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: "Reorder images"
							}), sortOptions.map((option) => /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => {
									applySort(option.value);
									setSortOpen(false);
								},
								className: "flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:text-brand-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary",
								children: option.label
							}, option.value))]
						})]
					}),
					/* @__PURE__ */ jsxs(ToolToolbarStat, { children: [
						itemCount,
						" ",
						itemCount === 1 ? "image" : "images",
						" · ",
						formatFileSize(total)
					] })
				] }),
				privacyTtlMinutes: limits.ttlMinutes,
				supporting: /* @__PURE__ */ jsxs(ToolSupportingShell, { children: [
					/* @__PURE__ */ jsx(ToolHowTo, {
						title: "How to combine images into a PDF",
						steps: [
							"Add one or more JPG images.",
							"Drag the cards or use Sort to set the page order.",
							"Choose the page size and orientation after inspection.",
							"Create the PDF and download it."
						],
						children: /* @__PURE__ */ jsx("p", {
							className: "mt-3 text-md leading-6 text-slate-500",
							children: "Press and move your images to set the page order. The first card becomes the first page."
						})
					}),
					/* @__PURE__ */ jsx(ToolWhatItDoes, {
						title: "Order and page size",
						items: [
							"Every image becomes one page in the PDF.",
							"Fit to image keeps the original proportions without adding margins.",
							"A4 and Letter place the image on a standard page; orientation controls the page shape.",
							"JPEG data is passed through, so images are not recompressed."
						]
					}),
					/* @__PURE__ */ jsx(ToolLimits, { items: [
						{
							label: "Format",
							value: "JPG or JPEG"
						},
						{
							label: "Images",
							value: `Up to ${limits.maxImages}`
						},
						{
							label: "Per image",
							value: `Up to ${formatFileSize(limits.maxFileSizeBytes)}`
						},
						{
							label: "Combined",
							value: `Up to ${formatFileSize(limits.maxOperationSizeBytes)}`
						},
						{
							label: "Files deleted",
							value: `After ${limits.ttlMinutes} minutes`
						}
					] }),
					/* @__PURE__ */ jsx(ToolUses, { uses: [
						"Scanned receipts",
						"Photo packs",
						"Paperwork photos",
						"Portfolio pages",
						"Application documents"
					] }),
					/* @__PURE__ */ jsx(ToolFaq, { faqs: [
						{
							question: "Can I use PNG images?",
							answer: "This tool accepts JPG and JPEG only. Convert PNG files to JPG before adding them."
						},
						{
							question: "What happens with mixed image sizes?",
							answer: "Each page is created from its own image. Fit to image preserves the original proportions; A4 and Letter standardise the page size."
						},
						{
							question: "Is EXIF rotation applied?",
							answer: "Image dimensions are read from the file. Photos that rely on EXIF orientation may need to be rotated in your gallery before conversion."
						},
						{
							question: "When are my files deleted?",
							answer: `Uploaded images and the PDF are removed from private temporary storage after ${limits.ttlMinutes} minutes.`
						}
					] })
				] }),
				related: relatedTools.length > 0 ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("h2", {
					className: "text-2xl font-bold",
					children: "Related tools"
				}), /* @__PURE__ */ jsx("div", {
					className: "mt-5",
					children: /* @__PURE__ */ jsx(ToolGrid, { tools: relatedTools })
				})] }) : void 0,
				children: progressOpen ? /* @__PURE__ */ jsx(ToolProgressPanel, {
					toolId,
					open: progressOpen,
					label: inspection ? "Creating PDF" : "Uploading and inspecting images",
					steps: [
						{ title: "Uploading images" },
						{ title: inspection ? "Creating PDF" : "Inspecting images" },
						{ title: "Ready to download" }
					],
					stage,
					progress: upload.progress?.percentage ?? null,
					summary: progressSummary,
					result: dialogResult,
					errors,
					ttlMinutes: limits.ttlMinutes,
					onClose: closeDialog,
					onDownload: download,
					actions: /* @__PURE__ */ jsx(FileWorkflowActions, {
						file: null,
						sourceFormat: null,
						manifest: fileActionManifest,
						currentToolId: toolId,
						layout: "stacked",
						startAgainLabel: "Create another PDF",
						onStartAgain: () => {
							reset();
							openPicker();
						}
					}),
					readyTitle: "Your PDF is ready",
					errorTitle: "The PDF was not created"
				}) : /* @__PURE__ */ jsx(Fragment$1, { children: /* @__PURE__ */ jsx("div", {
					className: "mx-auto max-w-5xl",
					children: /* @__PURE__ */ jsxs("form", {
						id: "from-jpg-form",
						onSubmit: submit,
						children: [
							!inspection ? /* @__PURE__ */ jsx(Fragment$1, { children: files.length === 0 ? /* @__PURE__ */ jsxs("div", {
								"data-tool-upload": true,
								tabIndex: -1,
								className: "mx-auto max-w-2xl outline-none",
								children: [/* @__PURE__ */ jsx(FileDropZone, {
									variant: "hero",
									onFiles: addFiles,
									accept: "image/jpeg,.jpg,.jpeg",
									multiple: true,
									disabled: upload.processing,
									"aria-label": "Upload JPG images"
								}), /* @__PURE__ */ jsxs("p", {
									className: "mt-3 text-center text-xs text-slate-500",
									children: [
										"JPG or JPEG · up to ",
										limits.maxImages,
										" images · ",
										formatFileSize(limits.maxFileSizeBytes),
										" each"
									]
								})]
							}) : /* @__PURE__ */ jsxs("div", {
								"data-tool-upload": true,
								tabIndex: -1,
								className: "outline-none",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "text-center text-sm text-slate-600",
										children: "Press and move your images to set the page order."
									}),
									/* @__PURE__ */ jsx("div", {
										className: "mt-6",
										children: /* @__PURE__ */ jsx(JpgImageGrid, {
											items: localItems,
											disabled: upload.processing,
											onMove: moveFiles,
											onRemove: (index) => {
												clearErrors();
												upload.setData("files", files.filter((_, position) => position !== index));
											},
											onAdd: openPicker,
											addLabel: "Add more images"
										})
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "mt-4 text-center text-xs text-slate-500",
										children: [
											"JPG or JPEG · ",
											files.length,
											"/",
											limits.maxImages,
											" images · ",
											formatFileSize(total)
										]
									})
								]
							}) }) : /* @__PURE__ */ jsxs("div", {
								"data-tool-upload": true,
								tabIndex: -1,
								className: "space-y-4 outline-none",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "rounded-xl border bg-white p-4 sm:p-5",
										children: [
											/* @__PURE__ */ jsxs("p", {
												className: "font-semibold",
												children: [
													inspection.images.length,
													" ",
													inspection.images.length === 1 ? "image" : "images",
													" ready"
												]
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "mt-1 text-sm text-slate-500",
												children: [formatFileSize(inspection.totalSize), " · drag the cards or use the arrows to set the page order."]
											}),
											/* @__PURE__ */ jsx("div", {
												className: "mt-4",
												children: /* @__PURE__ */ jsx(JpgImageGrid, {
													items: inspectedItems,
													disabled: process.processing,
													onMove: moveImages
												})
											})
										]
									}),
									/* @__PURE__ */ jsx(ToolSettingsSection, {
										title: "Page size",
										description: "Choose how each image sits on its PDF page.",
										children: /* @__PURE__ */ jsx(ToolOptionCards, {
											label: "Page size",
											name: "page-size",
											value: process.data.page_size,
											onChange: (value) => process.setData("page_size", value),
											options: [
												{
													value: "fit",
													label: "Fit to image"
												},
												{
													value: "a4",
													label: "A4"
												},
												{
													value: "letter",
													label: "Letter"
												}
											],
											disabled: process.processing
										})
									}),
									process.data.page_size !== "fit" && /* @__PURE__ */ jsx(ToolSettingsSection, {
										title: "Orientation",
										description: "Auto follows the image orientation.",
										children: /* @__PURE__ */ jsx(ToolSelectField, {
											label: "Orientation",
											id: "orientation",
											value: process.data.orientation,
											onValueChange: (value) => process.setData("orientation", value),
											options: [
												{
													value: "auto",
													label: "Auto"
												},
												{
													value: "portrait",
													label: "Portrait"
												},
												{
													value: "landscape",
													label: "Landscape"
												}
											]
										})
									}),
									/* @__PURE__ */ jsxs(ToolSummaryLine, { children: [
										inspection.images.length,
										" images → ",
										inspection.images.length,
										" pages"
									] }),
									/* @__PURE__ */ jsx("button", {
										type: "submit",
										disabled: !canSubmit,
										className: "flex min-h-11 w-full items-center justify-center rounded-full bg-brand-secondary px-5 font-semibold text-white transition-colors hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-40 sm:hidden",
										children: submitLabel
									})
								]
							}),
							!inspection && files.length > 0 && /* @__PURE__ */ jsx("div", {
								className: "mt-6 flex justify-center",
								children: /* @__PURE__ */ jsx("button", {
									type: "submit",
									disabled: !canSubmit,
									className: "inline-flex min-h-11 items-center justify-center rounded-full border bg-white px-5 font-semibold text-brand-ink transition-colors hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-40",
									children: "Continue"
								})
							}),
							errors.length > 0 && /* @__PURE__ */ jsx("div", {
								role: "alert",
								className: "mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700",
								children: /* @__PURE__ */ jsx("ul", {
									className: "list-disc pl-5",
									children: errors.map((error) => /* @__PURE__ */ jsx("li", { children: error }, error))
								})
							})
						]
					})
				}) })
			}),
			/* @__PURE__ */ jsx(FloatingInterstitial, {
				placement: "tool-interstitial",
				config: ads,
				visible: interstitialVisible
			})
		]
	});
}
export { FromJpg as default };
