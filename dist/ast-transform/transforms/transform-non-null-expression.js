// src/ast-transform/transforms/transform-non-null-expression.ts
const visitNonNullAssert = (node, transformer) => ({
	type: "TSNonNullExpression",
	expression: transformer.transformChild(node.expression)
});
export { visitNonNullAssert };
