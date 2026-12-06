import { useEffect, useRef } from "react";
import { n as claimFileHandoff, s as track } from "./format-file-size-B7aH7NLk.js";
// resources/js/components/tools/file-workflow-handoff.tsx
function FileWorkflowHandoff({ route, acceptedFormats, acceptedTargets, onClaim, toolId }) {
	const claim = useRef(onClaim);
	useEffect(() => {
		const handoff = claimFileHandoff({
			route,
			acceptedFormats,
			acceptedTargets
		});
		if (!handoff) return;
		claim.current(handoff.file, handoff.sourceFormat);
		track("universal_handoff_completed", {
			tool: toolId,
			file_type: handoff.sourceFormat,
			output_format: handoff.action.outputFormat ?? "same",
			origin: handoff.origin
		});
	}, [
		acceptedFormats,
		acceptedTargets,
		route,
		toolId
	]);
	return null;
}
export { FileWorkflowHandoff as t };
