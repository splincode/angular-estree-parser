// src/ast-transform/transforms/transform-arrow-function-expression.ts
const visitArrowFunction = (node, transformer) => ({
	type: "ArrowFunctionExpression",
	params: node.parameters.map((parameter) => transformer.createNode({
		type: "Identifier",
		name: parameter.name
	}, parameter.sourceSpan)),
	body: transformer.transformChild(node.body),
	generator: false,
	async: false
});
export { visitArrowFunction };
