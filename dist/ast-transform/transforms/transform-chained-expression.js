// src/ast-transform/transforms/transform-chained-expression.ts
const visitChain = (node, transformer) => ({
	type: "NGChainedExpression",
	expressions: transformer.transformChildren(node.expressions)
});
export { visitChain };
