// src/ast-transform/transforms/transform-spread-element.ts
const visitSpreadElement = (node, transformer) => ({
	type: "SpreadElement",
	argument: transformer.transformChild(node.expression)
});
export { visitSpreadElement };
