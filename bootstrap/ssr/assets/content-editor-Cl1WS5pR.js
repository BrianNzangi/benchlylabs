import { Link, useForm, usePage } from "@inertiajs/react";
import { B as ExternalLink, Cn as TextAlignStart, Ct as Link2, Et as ListOrdered, P as Code2, Qt as Quote, Sn as TextAlignJustify, Tt as ListChecks, bn as TextAlignCenter, gt as Italic, hn as SquareCode, ot as Heading2, p as Bold, st as Heading3, vn as Strikethrough, wt as List, xn as TextAlignEnd, yn as Table2, zt as Minus } from "./theme-toggle-BktovN-m.js";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { t as Button } from "./button-BFI7a_uE.js";
import { t as Field } from "./field-9GRvH0k8.js";
import { n as PopoverContent, r as PopoverTrigger, t as Popover } from "./popover-BOnihMIL.js";
import { t as Textarea } from "./textarea-N1re6MzM.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as Input } from "./input-caXVQQwz.js";
import { t as SelectField } from "./select-field-csS2tGgg.js";
import { t as AdminLayout } from "./admin-layout-BWkVwtDC.js";
// resources/js/lib/markdown-tools.ts
var ALIGNMENT_MARKER = /^\{[^}\n]*\.align-(?:start|center|end|justify)[^}\n]*\}$/;
/**
* Wrap the current selection in inline Markdown delimiters. Falls back to the
* placeholder when nothing is selected and keeps the placeholder selected.
*/
function wrapInline(value, start, end, before, after = "", placeholder = "") {
	const selected = value.slice(start, end) || placeholder;
	return {
		value: value.slice(0, start) + before + selected + after + value.slice(end),
		selectionStart: start + before.length,
		selectionEnd: start + before.length + selected.length
	};
}
/**
* Prefix the current line, or every non-empty line in the selection, with a
* Markdown marker. Numbered lists pass a function that increments per line.
*/
function prefixLines(value, start, end, prefix) {
	const lineStart = value.lastIndexOf("\n", start - 1) + 1;
	if (start === end) {
		const marker = typeof prefix === "function" ? prefix(0) : prefix;
		return {
			value: value.slice(0, lineStart) + marker + value.slice(lineStart),
			selectionStart: start + marker.length,
			selectionEnd: start + marker.length
		};
	}
	const lineBreak = value.indexOf("\n", end);
	const lineEnd = lineBreak === -1 ? value.length : lineBreak;
	let counter = 0;
	const block = value.slice(lineStart, lineEnd).split("\n").map((line) => line.trim() === "" ? line : (typeof prefix === "function" ? prefix(counter++) : prefix) + line).join("\n");
	return {
		value: value.slice(0, lineStart) + block + value.slice(lineEnd),
		selectionStart: lineStart,
		selectionEnd: lineStart + block.length
	};
}
function insertBlock(value, start, end, block, selectionOffset, selectionLength) {
	const before = value.slice(0, start);
	const after = value.slice(end);
	const leading = before === "" || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
	const trailing = after === "" || after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n";
	const blockStart = start + leading.length;
	return {
		value: before + leading + block + trailing + after,
		selectionStart: blockStart + selectionOffset,
		selectionEnd: blockStart + selectionOffset + selectionLength
	};
}
/**
* Insert a GitHub-flavoured Markdown table. The first header placeholder is
* selected so the author can start typing immediately.
*/
function insertTable(value, start, end, columns, rows) {
	const columnCount = Math.min(6, Math.max(2, Math.trunc(columns)));
	const rowCount = Math.min(6, Math.max(2, Math.trunc(rows)));
	const cells = (fill) => Array.from({ length: columnCount }, (_, index) => fill(index));
	return insertBlock(value, start, end, [
		`| ${cells((index) => `Column ${index + 1}`).join(" | ")} |`,
		`| ${cells(() => "---").join(" | ")} |`,
		...Array.from({ length: rowCount - 1 }, () => `| ${cells(() => "").join(" | ")} |`)
	].join("\n"), 2, 8);
}
/**
* Wrap the selection in a fenced code block, or insert an empty block at the
* cursor with the placeholder selected.
*/
function insertCodeBlock(value, start, end) {
	const selected = value.slice(start, end);
	return insertBlock(value, start, end, selected === "" ? "```\ncode\n```" : "```\n" + selected + "\n```", 4, selected === "" ? 4 : selected.length);
}
function insertHorizontalRule(value, start, end) {
	return insertBlock(value, start, end, "---", 3, 0);
}
/**
* Toggle a `{.align-*}` block attribute above the paragraph(s) in the current
* selection. `start` removes any alignment marker.
*/
function toggleAlignment(value, start, end, alignment) {
	const lineStart = value.lastIndexOf("\n", start - 1) + 1;
	const lineBreak = value.indexOf("\n", end);
	const lineEnd = lineBreak === -1 ? value.length : lineBreak;
	const blockStarts = [];
	let offset = lineStart;
	let inBlock = false;
	for (const line of value.slice(lineStart, lineEnd).split("\n")) {
		if (line.trim() === "" || ALIGNMENT_MARKER.test(line)) inBlock = false;
		else if (!inBlock) {
			blockStarts.push(offset);
			inBlock = true;
		}
		offset += line.length + 1;
	}
	if (blockStarts.length === 0) {
		const marker = `{.align-${alignment}}\n`;
		return {
			value: value.slice(0, lineStart) + marker + value.slice(lineStart),
			selectionStart: lineStart + marker.length,
			selectionEnd: lineStart + marker.length
		};
	}
	let next = value;
	let selectionStart = start;
	let selectionEnd = end;
	const shift = (position, at, delta) => position >= at ? position + delta : position;
	for (let index = blockStarts.length - 1; index >= 0; index--) {
		const blockStart = blockStarts[index];
		const hasMarker = blockStart > 0;
		const markerStart = hasMarker ? next.lastIndexOf("\n", blockStart - 2) + 1 : 0;
		const markerLine = hasMarker ? next.slice(markerStart, blockStart - 1) : "";
		if (!hasMarker || !ALIGNMENT_MARKER.test(markerLine)) {
			if (alignment === "start") continue;
			const marker = `{.align-${alignment}}`;
			next = next.slice(0, blockStart) + marker + "\n" + next.slice(blockStart);
			const delta = marker.length + 1;
			selectionStart = shift(selectionStart, blockStart, delta);
			selectionEnd = shift(selectionEnd, blockStart, delta);
			continue;
		}
		if (alignment === "start") {
			next = next.slice(0, markerStart) + next.slice(blockStart);
			const delta = markerStart - blockStart;
			selectionStart = shift(selectionStart, markerStart, delta);
			selectionEnd = shift(selectionEnd, markerStart, delta);
			continue;
		}
		const updated = markerLine.replace(/\.align-(?:start|center|end|justify)/, `.align-${alignment}`);
		next = next.slice(0, markerStart) + updated + next.slice(blockStart - 1);
		const delta = updated.length - markerLine.length;
		selectionStart = shift(selectionStart, markerStart, delta);
		selectionEnd = shift(selectionEnd, markerStart, delta);
	}
	return {
		value: next,
		selectionStart,
		selectionEnd
	};
}
// resources/js/components/admin/markdown-editor.tsx
var toolButtonClass = "grid size-9 place-items-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary";
var toolGroups = [
	{
		label: "Text formatting",
		tools: [
			{
				label: "Bold",
				icon: Bold,
				run: (value, start, end) => wrapInline(value, start, end, "**", "**", "bold text")
			},
			{
				label: "Italic",
				icon: Italic,
				run: (value, start, end) => wrapInline(value, start, end, "_", "_", "italic text")
			},
			{
				label: "Strikethrough",
				icon: Strikethrough,
				run: (value, start, end) => wrapInline(value, start, end, "~~", "~~", "struck text")
			},
			{
				label: "Inline code",
				icon: Code2,
				run: (value, start, end) => wrapInline(value, start, end, "`", "`", "code")
			},
			{
				label: "Link",
				icon: Link2,
				run: (value, start, end) => wrapInline(value, start, end, "[", "](https://example.com)", "link text")
			}
		]
	},
	{
		label: "Headings",
		tools: [{
			label: "Heading 2",
			icon: Heading2,
			run: (value, start, end) => prefixLines(value, start, end, "## ")
		}, {
			label: "Heading 3",
			icon: Heading3,
			run: (value, start, end) => prefixLines(value, start, end, "### ")
		}]
	},
	{
		label: "Lists",
		tools: [
			{
				label: "Bulleted list",
				icon: List,
				run: (value, start, end) => prefixLines(value, start, end, "- ")
			},
			{
				label: "Numbered list",
				icon: ListOrdered,
				run: (value, start, end) => prefixLines(value, start, end, (index) => `${index + 1}. `)
			},
			{
				label: "Task list",
				icon: ListChecks,
				run: (value, start, end) => prefixLines(value, start, end, "- [ ] ")
			}
		]
	},
	{
		label: "Blocks",
		tools: [
			{
				label: "Blockquote",
				icon: Quote,
				run: (value, start, end) => prefixLines(value, start, end, "> ")
			},
			{
				label: "Code block",
				icon: SquareCode,
				run: insertCodeBlock
			},
			{
				label: "Horizontal rule",
				icon: Minus,
				run: insertHorizontalRule
			}
		]
	}
];
var alignments = [
	{
		label: "Align left",
		icon: TextAlignStart,
		value: "start"
	},
	{
		label: "Align center",
		icon: TextAlignCenter,
		value: "center"
	},
	{
		label: "Align right",
		icon: TextAlignEnd,
		value: "end"
	},
	{
		label: "Justify text",
		icon: TextAlignJustify,
		value: "justify"
	}
];
function ToolButton({ label, icon: Icon, onClick }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		"aria-label": label,
		title: label,
		className: toolButtonClass,
		children: /* @__PURE__ */ jsx(Icon, {
			"aria-hidden": "true",
			size: 17
		})
	});
}
function TableTool({ onInsert }) {
	const [open, setOpen] = useState(false);
	const [columns, setColumns] = useState("2");
	const [rows, setRows] = useState("2");
	return /* @__PURE__ */ jsxs(Popover, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ jsx(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				"aria-label": "Insert table",
				title: "Insert table",
				className: toolButtonClass,
				children: /* @__PURE__ */ jsx(Table2, {
					"aria-hidden": "true",
					size: 17
				})
			})
		}), /* @__PURE__ */ jsxs(PopoverContent, {
			className: "w-64 p-4",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-sm font-semibold text-brand-strong",
					children: "Insert table"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "mt-1 text-xs leading-5 text-slate-500",
					children: "Rows include the header row."
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-3 grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ jsxs("label", {
						className: "grid gap-1.5 text-sm",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-medium text-slate-700",
							children: "Columns"
						}), /* @__PURE__ */ jsx("select", {
							value: columns,
							onChange: (event) => setColumns(event.target.value),
							className: "min-h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-brand-strong shadow-xs outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20",
							children: [
								2,
								3,
								4,
								5,
								6
							].map((value) => /* @__PURE__ */ jsx("option", {
								value,
								children: value
							}, value))
						})]
					}), /* @__PURE__ */ jsxs("label", {
						className: "grid gap-1.5 text-sm",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-medium text-slate-700",
							children: "Rows"
						}), /* @__PURE__ */ jsx("select", {
							value: rows,
							onChange: (event) => setRows(event.target.value),
							className: "min-h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm text-brand-strong shadow-xs outline-none focus:border-brand-secondary focus:ring-2 focus:ring-brand-secondary/20",
							children: [
								2,
								3,
								4,
								5,
								6
							].map((value) => /* @__PURE__ */ jsx("option", {
								value,
								children: value
							}, value))
						})]
					})]
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					className: "mt-4 w-full",
					onClick: () => {
						onInsert(Number(columns), Number(rows));
						setOpen(false);
					},
					children: "Insert table"
				})
			]
		})]
	});
}
function MarkdownEditor({ id, value, onChange, error }) {
	const textarea = useRef(null);
	const words = value.trim() === "" ? 0 : value.trim().split(/\s+/).length;
	const applyEdit = (result) => {
		onChange(result.value);
		window.requestAnimationFrame(() => {
			const element = textarea.current;
			if (!element) return;
			element.focus();
			element.setSelectionRange(result.selectionStart, result.selectionEnd);
		});
	};
	const applyTool = (tool) => {
		const element = textarea.current;
		if (!element) return;
		applyEdit(tool.run(value, element.selectionStart, element.selectionEnd));
	};
	const applyAlignment = (alignment) => {
		const element = textarea.current;
		if (!element) return;
		applyEdit(toggleAlignment(value, element.selectionStart, element.selectionEnd, alignment));
	};
	const insertTableAtSelection = (columns, rows) => {
		const element = textarea.current;
		if (!element) return;
		applyEdit(insertTable(value, element.selectionStart, element.selectionEnd, columns, rows));
	};
	return /* @__PURE__ */ jsx(Field, {
		label: "Body",
		htmlFor: id,
		error,
		hint: `${words} ${words === 1 ? "word" : "words"} · Markdown supported, including tables and text alignment; raw HTML is stripped.`,
		children: /* @__PURE__ */ jsxs("div", {
			className: "overflow-hidden rounded-lg border bg-white shadow-xs focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/20",
			children: [/* @__PURE__ */ jsxs("div", {
				role: "toolbar",
				"aria-label": "Markdown formatting",
				className: "flex flex-wrap items-center gap-1 border-b bg-slate-50 p-2",
				children: [
					toolGroups.map((group, groupIndex) => /* @__PURE__ */ jsxs(Fragment, { children: [groupIndex > 0 && /* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						className: "mx-1 h-6 w-px bg-slate-200"
					}), /* @__PURE__ */ jsxs("div", {
						role: "group",
						"aria-label": group.label,
						className: "flex flex-wrap items-center gap-1",
						children: [group.tools.map((tool) => /* @__PURE__ */ jsx(ToolButton, {
							label: tool.label,
							icon: tool.icon,
							onClick: () => applyTool(tool)
						}, tool.label)), group.label === "Blocks" && /* @__PURE__ */ jsx(TableTool, { onInsert: insertTableAtSelection })]
					})] }, group.label)),
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						className: "mx-1 h-6 w-px bg-slate-200"
					}),
					/* @__PURE__ */ jsx("div", {
						role: "group",
						"aria-label": "Text alignment",
						className: "flex flex-wrap items-center gap-1",
						children: alignments.map((alignment) => /* @__PURE__ */ jsx(ToolButton, {
							label: alignment.label,
							icon: alignment.icon,
							onClick: () => applyAlignment(alignment.value)
						}, alignment.value))
					})
				]
			}), /* @__PURE__ */ jsx(Textarea, {
				ref: textarea,
				id,
				name: "body",
				value,
				onChange: (event) => onChange(event.target.value),
				required: true,
				rows: 18,
				placeholder: "Write the content in Markdown…",
				className: "min-h-80 resize-y rounded-none border-0 shadow-none focus:ring-0"
			})]
		})
	});
}
// resources/js/lib/slugify.ts
function slugify(value) {
	return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180);
}
// resources/js/components/admin/content-editor.tsx
var statuses = [
	{
		value: "draft",
		label: "Draft"
	},
	{
		value: "published",
		label: "Published"
	},
	{
		value: "scheduled",
		label: "Scheduled"
	},
	{
		value: "archived",
		label: "Archived"
	}
];
var dateTime = new Intl.DateTimeFormat("en", {
	dateStyle: "medium",
	timeStyle: "short"
});
var formatDate = (value) => value ? dateTime.format(new Date(value)) : null;
function toLocalInput(value) {
	if (!value) return "";
	const date = new Date(value);
	const pad = (part) => String(part).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function ContentEditor({ admin, mode, kind, record, categories = [] }) {
	const { status } = usePage().props;
	const [slugTouched, setSlugTouched] = useState(mode === "edit");
	const form = useForm({
		title: record?.title ?? "",
		slug: record?.slug ?? "",
		excerpt: record?.excerpt ?? "",
		body: record?.body ?? "",
		seo_title: record?.seo_title ?? "",
		seo_description: record?.seo_description ?? "",
		canonical_url: record?.canonical_url ?? "",
		category_id: record?.category_id != null ? String(record.category_id) : "none",
		status: record?.status ?? "draft",
		scheduled_at: toLocalInput(record?.scheduled_at ?? null),
		featured: record?.featured ?? false,
		featured_image: null,
		remove_featured_image: false
	});
	const imageInput = useRef(null);
	const [imagePreview, setImagePreview] = useState(null);
	useEffect(() => () => {
		if (imagePreview) URL.revokeObjectURL(imagePreview);
	}, [imagePreview]);
	const config = useMemo(() => kind === "article" ? {
		label: "Article",
		plural: "Articles",
		base: "/admin/content/articles",
		publicPath: "/blog"
	} : {
		label: "Page",
		plural: "Pages",
		base: "/admin/content/pages",
		publicPath: "/pages"
	}, [kind]);
	useEffect(() => {
		if (!form.isDirty) return;
		const warn = (event) => {
			event.preventDefault();
			event.returnValue = "";
		};
		window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [form.isDirty]);
	const updateTitle = (value) => {
		form.setData({
			...form.data,
			title: value,
			slug: slugTouched ? form.data.slug : slugify(value)
		});
	};
	const updateImage = (file) => {
		if (imagePreview) URL.revokeObjectURL(imagePreview);
		setImagePreview(file ? URL.createObjectURL(file) : null);
		form.setData({
			...form.data,
			featured_image: file,
			remove_featured_image: false
		});
	};
	const toggleRemoveImage = (checked) => {
		if (checked && imagePreview) {
			URL.revokeObjectURL(imagePreview);
			setImagePreview(null);
		}
		if (checked && imageInput.current) imageInput.current.value = "";
		form.setData({
			...form.data,
			remove_featured_image: checked,
			featured_image: checked ? null : form.data.featured_image
		});
	};
	const submit = (statusOverride) => {
		const nextStatus = statusOverride ?? form.data.status;
		form.transform((data) => ({
			...data,
			status: nextStatus,
			scheduled_at: nextStatus === "scheduled" && data.scheduled_at ? new Date(data.scheduled_at).toISOString() : null,
			canonical_url: data.canonical_url === "" ? null : data.canonical_url,
			excerpt: data.excerpt === "" ? null : data.excerpt,
			seo_title: data.seo_title === "" ? null : data.seo_title,
			seo_description: data.seo_description === "" ? null : data.seo_description,
			category_id: data.category_id === "none" ? null : data.category_id
		}));
		const options = {
			preserveScroll: true,
			onSuccess: () => {
				form.reset("featured_image", "remove_featured_image");
				setImagePreview(null);
				if (imageInput.current) imageInput.current.value = "";
			},
			onFinish: () => form.transform((data) => data)
		};
		if (mode === "create") form.post(config.base, options);
		else form.put(`${config.base}/${record?.id}`, options);
	};
	const host = typeof window === "undefined" ? "benchlylabs.test" : window.location.host;
	const hasErrors = Object.keys(form.errors).length > 0;
	const publishing = form.data.status === "scheduled";
	const publishedAt = formatDate(record?.published_at);
	const updatedAt = formatDate(record?.updated_at);
	const currentImage = imagePreview ?? (!form.data.remove_featured_image ? record?.featured_image_url : null);
	const saveLabel = mode === "create" ? "Save" : "Save changes";
	return /* @__PURE__ */ jsxs(AdminLayout, {
		admin,
		title: `${mode === "create" ? "Create" : "Edit"} ${config.label}`,
		children: [
			/* @__PURE__ */ jsxs("nav", {
				"aria-label": "Breadcrumb",
				className: "text-sm text-slate-500",
				children: [
					/* @__PURE__ */ jsx(Link, {
						href: config.base,
						className: "hover:text-slate-800",
						children: config.plural
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					" ",
					/* @__PURE__ */ jsx("span", {
						"aria-current": "page",
						children: mode === "create" ? "Create" : "Edit"
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex flex-wrap items-start justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
					className: "text-2xl font-bold text-brand-heading",
					children: mode === "create" ? `Create ${config.label.toLowerCase()}` : `Edit ${config.label.toLowerCase()}`
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1 text-sm text-slate-600",
					children: mode === "create" ? `Write a new ${config.label.toLowerCase()}, then save it as a draft or publish it.` : `Update content, search metadata, and publishing settings.`
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap gap-2",
					children: [
						mode === "edit" && record && /* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsxs(Link, {
								href: `${config.base}/${record.id}/preview`,
								children: [/* @__PURE__ */ jsx(ExternalLink, {
									"aria-hidden": "true",
									size: 16
								}), "Preview"]
							})
						}),
						/* @__PURE__ */ jsx(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ jsx(Link, {
								href: config.base,
								children: "Cancel"
							})
						}),
						/* @__PURE__ */ jsx(Button, {
							type: "submit",
							form: "content-form",
							disabled: form.processing,
							children: form.processing ? "Saving…" : saveLabel
						})
					]
				})]
			}),
			status && /* @__PURE__ */ jsx("p", {
				role: "status",
				className: "mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800",
				children: status
			}),
			hasErrors && /* @__PURE__ */ jsx("p", {
				role: "alert",
				className: "mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800",
				children: "Please fix the highlighted fields and try again."
			}),
			/* @__PURE__ */ jsxs("form", {
				id: "content-form",
				onSubmit: (event) => {
					event.preventDefault();
					submit();
				},
				className: "mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "content-heading",
						className: "rounded-xl border bg-white p-5 sm:p-6",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "content-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Content"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-5",
							children: [
								/* @__PURE__ */ jsx(Field, {
									label: "Title",
									htmlFor: "content-title",
									error: form.errors.title,
									children: /* @__PURE__ */ jsx(Input, {
										id: "content-title",
										value: form.data.title,
										onChange: (event) => updateTitle(event.target.value),
										required: true,
										maxLength: 180,
										placeholder: "A clear, descriptive title"
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "Slug",
									htmlFor: "content-slug",
									error: form.errors.slug,
									hint: `Public URL: ${config.publicPath}/${form.data.slug || "your-slug"}`,
									children: /* @__PURE__ */ jsx(Input, {
										id: "content-slug",
										value: form.data.slug,
										onChange: (event) => {
											setSlugTouched(true);
											form.setData("slug", event.target.value);
										},
										required: true,
										maxLength: 180,
										placeholder: "your-slug"
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "Excerpt",
									htmlFor: "content-excerpt",
									error: form.errors.excerpt,
									hint: `${form.data.excerpt.length}/300 · Used in listings and as a fallback description.`,
									children: /* @__PURE__ */ jsx(Textarea, {
										id: "content-excerpt",
										value: form.data.excerpt,
										onChange: (event) => form.setData("excerpt", event.target.value),
										rows: 3,
										maxLength: 300,
										placeholder: "A short summary of this content"
									})
								}),
								/* @__PURE__ */ jsx(MarkdownEditor, {
									id: "content-body",
									value: form.data.body,
									onChange: (value) => form.setData("body", value),
									error: form.errors.body
								})
							]
						})]
					}), /* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "seo-heading",
						className: "rounded-xl border bg-white p-5 sm:p-6",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "seo-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Search appearance"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-5",
							children: [
								/* @__PURE__ */ jsx(Field, {
									label: "SEO title",
									htmlFor: "content-seo-title",
									error: form.errors.seo_title,
									hint: `${form.data.seo_title.length}/180 · Falls back to the title.`,
									children: /* @__PURE__ */ jsx(Input, {
										id: "content-seo-title",
										value: form.data.seo_title,
										onChange: (event) => form.setData("seo_title", event.target.value),
										maxLength: 180,
										placeholder: "Title shown in search results"
									})
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "SEO description",
									htmlFor: "content-seo-description",
									error: form.errors.seo_description,
									hint: `${form.data.seo_description.length}/320 · Falls back to the excerpt.`,
									children: /* @__PURE__ */ jsx(Textarea, {
										id: "content-seo-description",
										value: form.data.seo_description,
										onChange: (event) => form.setData("seo_description", event.target.value),
										rows: 3,
										maxLength: 320,
										placeholder: "Description shown in search results"
									})
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "rounded-lg border bg-slate-50 p-4",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
											children: "Search preview"
										}),
										/* @__PURE__ */ jsxs("p", {
											className: "mt-3 truncate text-xs text-emerald-800",
											children: [
												host,
												config.publicPath,
												"/",
												form.data.slug || "your-slug"
											]
										}),
										/* @__PURE__ */ jsx("p", {
											className: "mt-1 truncate text-lg font-medium text-[#1a0dab]",
											children: form.data.seo_title || form.data.title || "Title"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "mt-1 line-clamp-2 text-sm text-slate-600",
											children: form.data.seo_description || form.data.excerpt || "Add an excerpt or SEO description to control how this page appears in search results."
										})
									]
								})
							]
						})]
					})]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "space-y-6 xl:sticky xl:top-20 xl:self-start",
					children: [/* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "publishing-heading",
						className: "rounded-xl border bg-white p-5",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "publishing-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Publishing"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-4",
							children: [
								/* @__PURE__ */ jsx(SelectField, {
									id: "content-status",
									label: "Status",
									value: form.data.status,
									onValueChange: (value) => form.setData("status", value),
									options: statuses,
									error: form.errors.status
								}),
								kind === "article" && /* @__PURE__ */ jsxs("label", {
									className: "flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3",
									children: [/* @__PURE__ */ jsx("input", {
										type: "checkbox",
										checked: form.data.featured,
										onChange: (event) => form.setData("featured", event.target.checked),
										className: "mt-0.5 size-4 rounded border-slate-300 accent-brand-secondary"
									}), /* @__PURE__ */ jsxs("span", {
										className: "text-sm",
										children: [/* @__PURE__ */ jsx("span", {
											className: "block font-semibold text-slate-700",
											children: "Feature on blog"
										}), /* @__PURE__ */ jsx("span", {
											className: "block text-xs leading-5 text-slate-500",
											children: "Featured articles appear in the Featured guides row at the top of /blog."
										})]
									})]
								}),
								publishing && /* @__PURE__ */ jsx(Field, {
									label: "Publish at",
									htmlFor: "content-scheduled-at",
									error: form.errors.scheduled_at,
									hint: "Uses your local time.",
									children: /* @__PURE__ */ jsx(Input, {
										id: "content-scheduled-at",
										type: "datetime-local",
										value: form.data.scheduled_at,
										onChange: (event) => form.setData("scheduled_at", event.target.value),
										required: true
									})
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-slate-500",
									children: publishedAt ? `Published ${publishedAt}` : publishing ? "Scheduled content stays private until the publish time." : "Drafts are only visible to administrators."
								}),
								updatedAt && /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-slate-500",
									children: ["Last updated ", updatedAt]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap gap-2 border-t pt-4",
									children: [/* @__PURE__ */ jsx(Button, {
										variant: "outline",
										onClick: () => submit("published"),
										disabled: form.processing,
										children: "Publish now"
									}), /* @__PURE__ */ jsx(Button, {
										variant: "outline",
										onClick: () => submit("draft"),
										disabled: form.processing,
										children: "Save as draft"
									})]
								})
							]
						})]
					}), /* @__PURE__ */ jsxs("section", {
						"aria-labelledby": "details-heading",
						className: "rounded-xl border bg-white p-5",
						children: [/* @__PURE__ */ jsx("h2", {
							id: "details-heading",
							className: "text-lg font-bold text-brand-heading",
							children: "Details"
						}), /* @__PURE__ */ jsxs("div", {
							className: "mt-4 grid gap-4",
							children: [
								kind === "article" && /* @__PURE__ */ jsx(SelectField, {
									id: "content-category",
									label: "Category",
									value: form.data.category_id,
									onValueChange: (value) => form.setData("category_id", value),
									options: [{
										value: "none",
										label: "No category"
									}, ...categories.map((category) => ({
										value: String(category.id),
										label: category.name
									}))],
									error: form.errors.category_id
								}),
								kind === "article" && /* @__PURE__ */ jsxs("div", {
									className: "grid gap-3 border-t pt-4",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "text-sm font-semibold text-slate-700",
											children: "Featured image"
										}),
										currentImage ? /* @__PURE__ */ jsx("img", {
											src: currentImage,
											alt: "",
											className: "aspect-video w-full rounded-lg border object-cover"
										}) : /* @__PURE__ */ jsx("div", {
											className: "grid aspect-video place-items-center rounded-lg border border-dashed bg-slate-50 px-3 text-center text-xs text-slate-500",
											children: "No image yet"
										}),
										/* @__PURE__ */ jsx("input", {
											ref: imageInput,
											type: "file",
											accept: "image/jpeg,image/png,image/webp",
											onChange: (event) => updateImage(event.target.files?.[0] ?? null),
											className: "block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-ink hover:file:bg-brand-secondary/10"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs leading-5 text-slate-500",
											children: "JPEG, PNG or WebP. Recommended 1200 × 675. Max 4 MB."
										}),
										form.errors.featured_image && /* @__PURE__ */ jsx("p", {
											role: "alert",
											className: "text-sm font-medium text-rose-700",
											children: form.errors.featured_image
										}),
										record?.featured_image_url && /* @__PURE__ */ jsxs("label", {
											className: "flex items-center gap-2 text-xs font-medium text-slate-600",
											children: [/* @__PURE__ */ jsx("input", {
												type: "checkbox",
												checked: form.data.remove_featured_image,
												onChange: (event) => toggleRemoveImage(event.target.checked),
												className: "size-4 rounded border-slate-300 accent-brand-secondary"
											}), " Remove current image"]
										})
									]
								}),
								/* @__PURE__ */ jsx(Field, {
									label: "Canonical URL",
									htmlFor: "content-canonical-url",
									error: form.errors.canonical_url,
									hint: "Optional. Leave blank to use the default URL.",
									children: /* @__PURE__ */ jsx(Input, {
										id: "content-canonical-url",
										type: "url",
										value: form.data.canonical_url,
										onChange: (event) => form.setData("canonical_url", event.target.value),
										maxLength: 2048,
										placeholder: "https://example.com/original"
									})
								})
							]
						})]
					})]
				})]
			})
		]
	});
}
export { ContentEditor as t };
