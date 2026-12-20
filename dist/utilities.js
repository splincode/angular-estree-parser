// src/utilities.ts
const getCharacterIndex = (text, test, fromIndex) => {
	for (let index = fromIndex; index < text.length; index++) if (test(text[index])) return index;
	/* c8 ignore next 4 @preserve */
	throw new Error(`Cannot find character from index ${fromIndex} in ${JSON.stringify(text)}`);
};
const lowercaseFirst = (string) => string.charAt(0).toLowerCase() + string.slice(1);
const sourceSpanToLocationInformation = ({ start, end }) => ({
	start,
	end,
	range: [start, end]
});
const isParenthesized = (node) => Boolean(node.extra?.parenthesized);
const isOptionalObjectOrCallee = (node) => {
	while (node.type === "TSNonNullExpression" && !isParenthesized(node)) node = node.expression;
	return (node.type === "OptionalCallExpression" || node.type === "OptionalMemberExpression") && !isParenthesized(node);
};
export { getCharacterIndex, isOptionalObjectOrCallee, lowercaseFirst, sourceSpanToLocationInformation };
