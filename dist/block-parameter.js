import { ASTWithSource, TmplAstBoundDeferredTrigger, TmplAstBoundaryBlock, TmplAstDeferredBlock, TmplAstHoverDeferredTrigger, TmplAstIdleDeferredTrigger, TmplAstImmediateDeferredTrigger, TmplAstInteractionDeferredTrigger, TmplAstNeverDeferredTrigger, TmplAstTimerDeferredTrigger, TmplAstViewportDeferredTrigger, parseTemplate } from "@angular/compiler";
import { transformAstNode } from "./ast-transform/index.js";
import { parseBinding } from "./estree-parser.js";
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
function transformTrigger(trigger, text) {
	const name = trigger.nameSpan ?? trigger.whenOrOnSourceSpan;
	if (!name) return;
	const start = name.start.offset - 8;
	const end = trigger.sourceSpan.end.offset - 8;
	if (start < 0 || start >= end || end > text.length) return;
	const span = sourceSpanToLocationInformation({
		start,
		end
	});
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
		if (text.slice(ast.sourceSpan.end - 8).trim()) return;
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
		let object;
		if (reference === null) object = transformExpression(options, text, options.sourceSpan.start - from);
		else {
			const { comments, ...binding } = parseBinding(" ".repeat(from) + text.slice(from, to));
			if (comments.length) return;
			object = binding;
		}
		if (object.type !== "ObjectExpression") return;
		return {
			type: "NGViewportTrigger",
			...span,
			reference,
			options: object
		};
	}
}
function parseDeferredParameter(text) {
	const { nodes, errors } = parseTemplate(deferPrefix + text + ") {} @placeholder {<div></div>}", "");
	const [block] = nodes;
	if (errors || nodes.length !== 1 || !(block instanceof TmplAstDeferredBlock) || block.children.length || block.error || block.loading || !block.placeholder) return;
	const active = [
		["main", block.triggers],
		["prefetch", block.prefetchTriggers],
		["hydrate", block.hydrateTriggers]
	].filter(([, group]) => Object.keys(group).length > 0);
	if (active.length !== 1) return;
	const [[phase, group]] = active;
	const triggers = [];
	for (const trigger of Object.values(group)) {
		const node = transformTrigger(trigger, text);
		if (!node) return;
		triggers.push(node);
	}
	triggers.sort((a, b) => a.start - b.start);
	const suffix = text.slice(triggers.at(-1).end).trim();
	if (suffix && suffix !== ",") return;
	if (triggers.some((item, index) => index > 0 && text.slice(triggers[index - 1].end, item.start).trim() !== ",")) return;
	return {
		type: "NGDeferredParameter",
		...sourceSpanToLocationInformation({
			start: 0,
			end: text.length
		}),
		phase,
		triggers,
		comments: []
	};
}
function parseErrorParameter(text) {
	const { nodes, errors } = parseTemplate(errorPrefix + text + ") {}", "");
	const [block] = nodes;
	if (errors || nodes.length !== 1 || !(block instanceof TmplAstBoundaryBlock) || block.errorBlocks.length !== 1 || block.errorBlocks[0].children.length) return;
	const condition = block.errorBlocks[0].expression;
	if (!condition) return;
	const start = condition.sourceSpan.start - 21;
	const end = condition.sourceSpan.end - 21;
	if (start < 0 || start >= end || end > text.length || text.slice(0, start).trim() !== "when" || text.slice(end).trim() || /[\r\n\u2028\u2029]/u.test(text.slice(start, end))) return;
	return {
		type: "NGErrorParameter",
		...sourceSpanToLocationInformation({
			start: 0,
			end: text.length
		}),
		expression: transformExpression(condition, text, 21),
		comments: []
	};
}
function parseBlockParameter(blockName, text) {
	if (blockName === "defer") return parseDeferredParameter(text);
	if (blockName === "error") return parseErrorParameter(text);
}
export { parseBlockParameter };
