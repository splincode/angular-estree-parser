import { CommentLine, LocationInformation, NGBaseNode, NGChainedExpression, NGEmptyExpression, NGNode, NGOwnNode, NGPipeExpression, Range, StartEnd } from "./ast-transform/node-types.js";
import { NGBlockParameters, NGDeferredTrigger } from "./block-parameter.js";
import { NGMicrosyntax, NGMicrosyntaxAs, NGMicrosyntaxExpression, NGMicrosyntaxKey, NGMicrosyntaxKeyedExpression, NGMicrosyntaxLet, NGMicrosyntaxNode } from "./microsyntax/microsyntax-node-types.js";
export type NGAst = NGNode | NGMicrosyntaxNode | NGBlockParameters | NGDeferredTrigger;
export type NGNodeTypes = NGAst['type'];
export type NGNodeMap = { [NodeType in NGNodeTypes]: Extract<NGAst, {
  type: NodeType;
}>; };
export type { CommentLine, LocationInformation, NGBaseNode, NGBlockParameters, NGChainedExpression, NGDeferredTrigger, NGEmptyExpression, NGMicrosyntax, NGMicrosyntaxAs, NGMicrosyntaxExpression, NGMicrosyntaxKey, NGMicrosyntaxKeyedExpression, NGMicrosyntaxLet, NGMicrosyntaxNode, NGNode, NGOwnNode, NGPipeExpression, Range, StartEnd };