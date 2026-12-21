import { ASTWithSource, TmplAstBoundDeferredTrigger, TmplAstBoundaryBlock, TmplAstDeferredBlock, TmplAstHoverDeferredTrigger, TmplAstIdleDeferredTrigger, TmplAstImmediateDeferredTrigger, TmplAstInteractionDeferredTrigger, TmplAstNeverDeferredTrigger, TmplAstTimerDeferredTrigger, TmplAstViewportDeferredTrigger, parseTemplate } from "@angular/compiler";
import { transformAstNode } from "./ast-transform/index.js";
import { sourceSpanToLocationInformation } from "./utilities.js";
// src/block-parameter.ts
function transformExpression(ast, text, offset) {
	const expression = transformAstNode(ast, " ".repeat(offset) + text);
	function rebase(node) {
		node.start -= offset;
		node.end -= offset;
		node.range = [node.start, node.end];
		for (const value of Object.values(node)) if (Array.isArray(value)) {
			for (const child of value) if (child?.range) rebase(child);
		} else if (value?.range) rebase(value);
	}
	rebase(expression);
	return expression;
}
const deferPrefix = "@defer (";
const errorPrefix = "@boundary {} @error (";
function transformTrigger(trigger, phase, text) {
	const name = trigger.nameSpan ?? trigger.whenOrOnSourceSpan;
	if (!name) return;
	const start = name.start.offset - 8;
	const end = trigger.sourceSpan.end.offset - 8;
	if (start < 0 || start >= end || end > text.length) return;
	const span = {
		...sourceSpanToLocationInformation({
			start,
			end
		}),
		phase
	};
	if (trigger instanceof TmplAstIdleDeferredTrigger) return {
		type: "NGIdleTrigger",
		...span,
		timeout: trigger.timeout
	};
	if (trigger instanceof TmplAstTimerDeferredTrigger) return {
		type: "NGTimerTrigger",
		...span,
		delay: trigger.delay
	};
	if (trigger instanceof TmplAstImmediateDeferredTrigger) return {
		type: "NGImmediateTrigger",
		...span
	};
	if (trigger instanceof TmplAstNeverDeferredTrigger) return {
		type: "NGNeverTrigger",
		...span
	};
	if (trigger instanceof TmplAstHoverDeferredTrigger) return {
		type: "NGHoverTrigger",
		...span,
		reference: trigger.reference
	};
	if (trigger instanceof TmplAstInteractionDeferredTrigger) return {
		type: "NGInteractionTrigger",
		...span,
		reference: trigger.reference
	};
	if (trigger instanceof TmplAstBoundDeferredTrigger) {
		const ast = trigger.value instanceof ASTWithSource ? trigger.value.ast : trigger.value;
		if (text.slice(ast.sourceSpan.end - 8, end).trim()) return;
		return {
			type: "NGWhenTrigger",
			...span,
			expression: transformExpression(ast, text, 8)
		};
	}
	if (trigger instanceof TmplAstViewportDeferredTrigger) {
		const { reference, options } = trigger;
		if (!options) return {
			type: "NGViewportTrigger",
			...span,
			reference,
			options: null
		};
		const from = text.indexOf("{", start);
		const to = from + options.sourceSpan.end - options.sourceSpan.start;
		if (from < start || to > end || text[to - 1] !== "}") return;
		const object = transformExpression(options, text, options.sourceSpan.start - from);
		if (object.type !== "ObjectExpression") return;
		return {
			type: "NGViewportTrigger",
			...span,
			reference,
			options: object
		};
	}
}
function parseDeferredParameters(text) {
	const { nodes, errors } = parseTemplate(deferPrefix + text + ") {} @placeholder {<div></div>}", "");
	const [block] = nodes;
	if (errors || nodes.length !== 1 || !(block instanceof TmplAstDeferredBlock) || block.children.length || block.error || block.loading || !block.placeholder) return;
	const groups = [
		["main", block.triggers],
		["prefetch", block.prefetchTriggers],
		["hydrate", block.hydrateTriggers]
	];
	const triggers = [];
	for (const [phase, group] of groups) for (const trigger of Object.values(group)) {
		const node = transformTrigger(trigger, phase, text);
		if (!node) return;
		triggers.push(node);
	}
	if (!triggers.length) return;
	triggers.sort((a, b) => a.start - b.start);
	return {
		type: "NGDeferredParameters",
		...sourceSpanToLocationInformation({
			start: 0,
			end: text.length
		}),
		triggers,
		comments: []
	};
}
function parseErrorParameters(text) {
	const { nodes, errors } = parseTemplate(errorPrefix + text + ") {}", "");
	const [block] = nodes;
	if (errors || nodes.length !== 1 || !(block instanceof TmplAstBoundaryBlock) || block.errorBlocks.length !== 1 || block.errorBlocks[0].children.length) return;
	const condition = block.errorBlocks[0].expression;
	if (!condition) return;
	const start = condition.sourceSpan.start - 21;
	const end = condition.sourceSpan.end - 21;
	if (start < 0 || start >= end || end > text.length || text.slice(0, start).trim() !== "when" || text.slice(end).trim() || /[\r\n\u2028\u2029]/u.test(text.slice(start, end))) return;
	return {
		type: "NGErrorParameters",
		...sourceSpanToLocationInformation({
			start: 0,
			end: text.length
		}),
		expression: transformExpression(condition, text, 21),
		comments: []
	};
}
function parseBlockParameters(blockName, text) {
	if (blockName === "defer") return parseDeferredParameters(text);
	if (blockName === "error") return parseErrorParameters(text);
}
export { parseBlockParameters };
