import { ParenthesizedExpression } from "@angular/compiler";
import { Source } from "../source.js";
import { transformVisitors } from "./visitors.js";
// src/ast-transform/node-transformer.ts
var NodeTransformer = class NodeTransformer extends Source {
	node;
	ancestors;
	constructor({ node, text, ancestors = [] }) {
		super(text);
		this.node = node;
		this.ancestors = ancestors;
	}
	create(properties, location, ancestors = this.ancestors) {
		if (ancestors[0] instanceof ParenthesizedExpression) properties.extra = {
			...properties.extra,
			parenthesized: true
		};
		return super.createNode(properties, properties.range ?? location ?? this.node);
	}
	transformChild(child) {
		return new NodeTransformer({
			node: child,
			ancestors: [this.node, ...this.ancestors],
			text: this.text
		}).transform();
	}
	transformChildren(children) {
		return children.map((child) => this.transformChild(child));
	}
	transform() {
		const { node } = this;
		const properties = node.visit(transformVisitors, this);
		return this.create(properties, this.node);
	}
	static transform(node, text) {
		return new NodeTransformer({
			node,
			text,
			ancestors: []
		}).transform();
	}
};
export { NodeTransformer };
