import { NodeTransformer } from "./node-transformer.js";
// src/ast-transform/ast-transformer.ts
var AstTransformer = class extends NodeTransformer {
	constructor(ast) {
		super({
			node: ast,
			text: ast.source
		});
	}
};
export { AstTransformer };
