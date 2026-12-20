// src/ast-transform/transforms/transform-array-expression.ts
const visitLiteralArray = (node, transformer) => ({
	type: "ArrayExpression",
	elements: transformer.transformChildren(node.expressions)
});
export { visitLiteralArray };
