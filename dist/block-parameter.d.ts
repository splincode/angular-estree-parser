import { ObjectExpression } from "@babel/types";
import "./types.js";
import { CommentLine, LocationInformation, NGNode } from "./ast-transform/node-types.js";
type Phase = 'main' | 'prefetch' | 'hydrate';
export type NGDeferredTrigger = LocationInformation & {
  phase: Phase;
} & ({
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
export type NGBlockParameters = LocationInformation & {
  comments: CommentLine[];
} & ({
  type: 'NGDeferredParameters';
  triggers: NGDeferredTrigger[];
} | {
  type: 'NGErrorParameters';
  expression: NGNode;
});
export declare function parseBlockParameters(blockName: string, text: string): NGBlockParameters | undefined;
export {};