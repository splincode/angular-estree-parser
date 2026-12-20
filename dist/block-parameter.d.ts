import { ObjectExpression } from "@babel/types";
import "./types.js";
import { CommentLine, LocationInformation, NGNode } from "./ast-transform/node-types.js";
export type NGDeferredTrigger = LocationInformation & ({
  type: 'NGIdleTrigger';
  timeout: number | null;
} | {
  type: 'NGTimerTrigger';
  delay: number;
} | {
  type: 'NGImmediateTrigger';
} | {
  type: 'NGNeverTrigger';
} | {
  type: 'NGHoverTrigger';
  reference: string | null;
} | {
  type: 'NGInteractionTrigger';
  reference: string | null;
} | {
  type: 'NGViewportTrigger';
  reference: string | null;
  options: ObjectExpression | null;
} | {
  type: 'NGWhenTrigger';
  expression: NGNode;
});
export type NGBlockParameter = LocationInformation & {
  comments: CommentLine[];
} & ({
  type: 'NGDeferredParameter';
  phase: 'main' | 'prefetch' | 'hydrate';
  triggers: NGDeferredTrigger[];
} | {
  type: 'NGErrorParameter';
  expression: NGNode;
});
export declare function parseBlockParameter(blockName: string, text: string): NGBlockParameter | undefined;