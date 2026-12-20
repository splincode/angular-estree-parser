import { Unary } from "@angular/compiler";
// src/ast-transform/transforms/transform-unary-expression.ts
const transformUnaryExpression = (operator) => (node, transformer) => ({
	type: "UnaryExpression",
	prefix: true,
	operator,
	argument: transformer.transformChild(node.expression)
});
const visitPrefixNot = transformUnaryExpression("!");
const visitTypeofExpression = transformUnaryExpression("typeof");
const visitVoidExpression = transformUnaryExpression("void");
const visitUnary = (node, transformer) => ({
	type: Unary.isUpdateOperation(node.operator) ? "UpdateExpression" : "UnaryExpression",
	prefix: node.isPrefix,
	operator: node.operator,
	argument: transformer.transformChild(node.expr)
});
export { visitPrefixNot, visitTypeofExpression, visitUnary, visitVoidExpression };
