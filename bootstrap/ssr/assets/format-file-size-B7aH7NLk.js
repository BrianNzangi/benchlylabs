// resources/js/lib/analytics.ts
function track(_event, _properties = {}) {}
// resources/js/lib/file-router.ts
var mimeFormats = {
	"application/pdf": "pdf",
	"image/jpeg": "jpg",
	"application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
};
var extension = (name) => name.toLowerCase().split(".").pop() ?? "";
async function detectSupportedFile(file) {
	const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
	let signature = null;
	if (bytes[0] === 37 && bytes[1] === 80 && bytes[2] === 68 && bytes[3] === 70) signature = "pdf";
	else if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) signature = "jpg";
	const ext = extension(file.name) === "jpeg" ? "jpg" : extension(file.name);
	const mime = mimeFormats[file.type] ?? null;
	if (signature) return {
		format: signature,
		category: "pdf",
		error: null
	};
	if (["pdf", "jpg"].includes(ext) || mime && ["pdf", "jpg"].includes(mime)) return {
		format: null,
		category: null,
		error: "We couldn't identify this file type."
	};
	if (ext === "docx" && mime === "docx") return {
		format: "docx",
		category: "document",
		error: null
	};
	return {
		format: null,
		category: null,
		error: "We don't have a tool for this file type yet."
	};
}
var current = null;
function setFileHandoff(value) {
	current = value;
}
function claimFileHandoff({ route, acceptedFormats, acceptedTargets }) {
	if (current?.action.route !== route) return null;
	const value = current;
	current = null;
	if (!acceptedFormats.includes(value.sourceFormat)) return null;
	const target = value.action.outputFormat;
	if (target && (target === value.sourceFormat || !acceptedTargets?.includes(target))) return null;
	return value;
}
function workflowActionGroups(manifest, sourceFormat, currentToolId) {
	return (manifest[sourceFormat]?.groups ?? []).map((group) => ({
		...group,
		actions: group.actions.filter((action) => action.workflowEnabled && action.toolId !== currentToolId)
	})).filter((group) => group.actions.length > 0);
}
function fileSizeBucket(bytes) {
	if (bytes < 1048576) return "under_1mb";
	if (bytes < 0xa00000) return "1_10mb";
	if (bytes < 0x6400000) return "10_100mb";
	return "over_100mb";
}
// resources/js/lib/format-file-size.ts
function formatFileSize(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	const units = [
		"KB",
		"MB",
		"GB"
	];
	let value = bytes / 1024;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit++;
	}
	return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[unit]}`;
}
export { setFileHandoff as a, fileSizeBucket as i, claimFileHandoff as n, workflowActionGroups as o, detectSupportedFile as r, track as s, formatFileSize as t };
