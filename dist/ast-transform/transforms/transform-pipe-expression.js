// src/ast-transform/transforms/transform-pipe-expression.ts
const visitPipe = (node, transformer) => ({
	type: "NGPipeExpression",
	left: transformer.transformChild(node.exp),
	right: transformer.create({
		type: "Identifier",
		name: node.name
	}, node.nameSpan),
	arguments: transformer.transformChildren(node.args)
});
export { visitPipe };
