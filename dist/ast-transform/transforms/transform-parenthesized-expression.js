// src/ast-transform/transforms/transform-parenthesized-expression.ts
const visitParenthesizedExpression = (node, transformer) => transformer.transformChild(node.expression);
export { visitParenthesizedExpression };
