import { AstTransformer } from "./ast-transformer.js";
import { NodeTransformer } from "./node-transformer.js";
// src/ast-transform/index.ts
const transformAstNode = (node, text) => NodeTransformer.transform(node, text);
const transformAst = (ast) => new AstTransformer(ast).transform();
export { transformAst, transformAstNode };
