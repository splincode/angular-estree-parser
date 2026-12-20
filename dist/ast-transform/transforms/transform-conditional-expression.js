// src/ast-transform/transforms/transform-conditional-expression.ts
const visitConditional = (node, transformer) => ({
	type: "ConditionalExpression",
	test: transformer.transformChild(node.condition),
	consequent: transformer.transformChild(node.trueExp),
	alternate: transformer.transformChild(node.falseExp)
});
export { visitConditional };
