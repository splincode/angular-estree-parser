import { CommentLine, NGNode } from "./ast-transform/node-types.js";
import { NGMicrosyntax } from "./microsyntax/microsyntax-node-types.js";
import "./types.js";
export declare const parseAction: (text: string) => NGNode & {
  comments: CommentLine[];
};
export declare const parseBinding: (text: string) => NGNode & {
  comments: CommentLine[];
};
export declare const parseSimpleBinding: (text: string) => NGNode & {
  comments: CommentLine[];
};
export declare const parseInterpolationExpression: (text: string) => NGNode & {
  comments: CommentLine[];
};
export declare const parseTemplateBindings: (text: string) => NGMicrosyntax;