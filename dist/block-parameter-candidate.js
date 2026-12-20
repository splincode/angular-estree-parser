// src/block-parameter-candidate.ts
/** Cheap prefilter for callers that load the Angular compiler lazily. */
function isBlockParameterCandidate(blockName, text) {
	return blockName === "defer" && text.includes("viewport") || blockName === "error" && /^when\s/u.test(text.trimStart());
}
export { isBlockParameterCandidate };
