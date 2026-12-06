import { Dn as Upload, In as cn, On as UploadCloud } from "./theme-toggle-BktovN-m.js";
import { jsx, jsxs } from "react/jsx-runtime";
// resources/js/components/tools/file-drop-zone.tsx
function FileDropZone({ onFiles, isDragging = false, className, accept, disabled, multiple, title, actionLabel, description, hint, media, showOr, actionIcon, variant = "default", ...props }) {
	const hero = variant === "hero";
	const resolvedTitle = title ?? (hero ? "" : "Drop your file here");
	const resolvedActionLabel = actionLabel ?? (hero ? "Upload your file" : "Choose File");
	const resolvedHint = hint ?? (hero ? "drop or paste a file here" : void 0);
	const resolvedMedia = media ?? (hero ? /* @__PURE__ */ jsx("img", {
		src: "/images/upload-file.png",
		alt: "",
		width: 428,
		height: 233,
		className: "h-20 w-auto sm:h-24"
	}) : /* @__PURE__ */ jsx(UploadCloud, {
		"aria-hidden": "true",
		className: "text-brand-secondary",
		size: 36
	}));
	const resolvedActionIcon = actionIcon ?? (hero ? /* @__PURE__ */ jsx(Upload, {
		"aria-hidden": "true",
		size: 17
	}) : void 0);
	const resolvedShowOr = showOr ?? !hero;
	const drop = (event) => {
		event.preventDefault();
		if (!disabled) onFiles(Array.from(event.dataTransfer.files));
	};
	return /* @__PURE__ */ jsxs("label", {
		onDragOver: (event) => event.preventDefault(),
		onDrop: drop,
		className: cn("flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-white p-6 text-center transition-colors focus-within:outline-2 focus-within:outline-brand-secondary", hero && "border-brand-secondary", isDragging && "border-brand-secondary bg-brand-soft", disabled && "cursor-not-allowed opacity-60", className),
		children: [
			resolvedMedia,
			resolvedTitle && /* @__PURE__ */ jsx("strong", {
				className: cn("text-lg", media || hero ? "mt-1" : "mt-3"),
				children: resolvedTitle
			}),
			description && /* @__PURE__ */ jsx("span", {
				className: "mt-1 max-w-md text-sm text-slate-500",
				children: description
			}),
			resolvedShowOr && /* @__PURE__ */ jsx("span", {
				className: "mt-2 text-sm text-slate-500",
				children: "or"
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-secondary px-5 py-3 font-semibold text-white transition-colors hover:bg-brand-primary",
				children: [resolvedActionIcon, resolvedActionLabel]
			}),
			resolvedHint && /* @__PURE__ */ jsx("span", {
				className: "mt-4 text-sm text-slate-600",
				children: resolvedHint
			}),
			/* @__PURE__ */ jsx("input", {
				...props,
				type: "file",
				accept,
				disabled,
				multiple,
				className: "sr-only",
				onChange: (event) => {
					const files = Array.from(event.target.files ?? []);
					event.currentTarget.value = "";
					onFiles(files);
				}
			})
		]
	});
}
export { FileDropZone as t };
