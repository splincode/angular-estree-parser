import { Binary } from "@angular/compiler";
// src/ast-transform/transforms/transform-binary-expression.ts
const isLogicalOperator = (operator) => operator === "&&" || operator === "||" || operator === "??";
const getType = (operator) => Binary.isAssignmentOperation(operator) ? "AssignmentExpression" : isLogicalOperator(operator) ? "LogicalExpression" : "BinaryExpression";
const visitBinary = (node, transformer) => ({
	type: getType(node.operation),
	operator: node.operation,
	left: transformer.transformChild(node.left),
	right: transformer.transformChild(node.right)
});
export { visitBinary };
