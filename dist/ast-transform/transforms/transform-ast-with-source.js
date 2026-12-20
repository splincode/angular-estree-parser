// src/ast-transform/transforms/transform-ast-with-source.ts
const visitASTWithSource = (node, transformer) => transformer.transformChild(node.ast);
export { visitASTWithSource };
