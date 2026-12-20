import { isOptionalObjectOrCallee } from "../../utilities.js";
// src/ast-transform/transforms/transform-call-expression.ts
const callOptions = { optional: false };
const safeCallOptions = { optional: true };
const transformCall = ({ optional }) => (node, transformer) => {
	const arguments_ = transformer.transformChildren(node.args);
	const callee = transformer.transformChild(node.receiver);
	return optional || isOptionalObjectOrCallee(callee) ? {
		type: "OptionalCallExpression",
		callee,
		arguments: arguments_,
		optional
	} : {
		type: "CallExpression",
		callee,
		arguments: arguments_
	};
};
const visitCall = transformCall(callOptions);
const visitSafeCall = transformCall(safeCallOptions);
export { visitCall, visitSafeCall };
