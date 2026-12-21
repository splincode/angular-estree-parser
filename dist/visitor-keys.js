import { visitorKeys as visitorKeys$1 } from "./ast-transform/visitor-keys.js";
import { visitorKeys as visitorKeys$2 } from "./microsyntax/visitor-keys.js";
// src/visitor-keys.ts
const visitorKeys = {
	NGDeferredParameters: ["triggers"],
	NGErrorParameters: ["expression"],
	NGWhenTrigger: ["expression"],
	NGViewportTrigger: ["options"],
	NGIdleTrigger: [],
	NGTimerTrigger: [],
	NGImmediateTrigger: [],
	NGNeverTrigger: [],
	NGInteractionTrigger: [],
	NGHoverTrigger: [],
	...visitorKeys$1,
	...visitorKeys$2
};
export { visitorKeys };
