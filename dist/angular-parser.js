import { Lexer, ParseError, ParseLocation, ParseSourceFile, ParseSourceSpan, Parser } from "@angular/compiler";
import { sourceSpanToLocationInformation } from "./utilities.js";
// src/angular-parser.ts
const FILE_NAME = "test.html";
const getCommentStart = Parser.prototype._commentStart;
const getParseSourceSpan = (text) => {
	const file = new ParseSourceFile(text, FILE_NAME);
	const start = new ParseLocation(file, 0, 0, 0);
	const end = start.moveBy(text.length);
	return {
		text,
		file,
		start,
		end,
		sourceSpan: new ParseSourceSpan(start, end)
	};
};
let parser;
const getParser = () => parser ??= new Parser(new Lexer());
const extractComments = (text) => {
	const commentStart = getCommentStart(text);
	if (commentStart === null) return [];
	return [{
		type: "CommentLine",
		value: text.slice(commentStart + 2),
		...sourceSpanToLocationInformation({
			start: commentStart,
			end: text.length
		})
	}];
};
const throwErrors = (parseResult) => {
	const { result } = parseResult;
	if (result.errors.length !== 0) {
		const [originalError] = result.errors;
		/* c8 ignore next 3 @preserve */
		if (!(originalError instanceof ParseError)) throw originalError;
		let { message } = originalError;
		{
			const match = message.match(/ in .*?@\d+:\d+$/);
			/* c8 ignore else @preserve */
			if (match) message = message.slice(0, match.index);
		}
		let location = parseResult.start;
		{
			const match = message.match(/at column (?<index>\d+)/);
			if (match) {
				message = message.slice(0, match.index);
				location = location.moveBy(Number(match.groups.index));
			}
		}
		const error = new SyntaxError(message.trim(), { cause: originalError });
		Object.assign(error, {
			location,
			span: originalError.span
		});
		error.cause ??= originalError;
		throw error;
	}
	return parseResult;
};
const createAstParser = (name) => (text) => {
	const context = getParseSourceSpan(text);
	return throwErrors({
		...context,
		result: getParser()[name](text, context.sourceSpan, 0),
		comments: extractComments(text)
	});
};
const parseAction = createAstParser("parseAction");
const parseBinding = createAstParser("parseBinding");
const parseSimpleBinding = createAstParser("parseSimpleBinding");
const parseInterpolationExpression = createAstParser("parseInterpolationExpression");
const parseTemplateBindings = (text) => {
	const context = getParseSourceSpan(text);
	return throwErrors({
		...context,
		result: getParser().parseTemplateBindings("", text, context.sourceSpan, 0, 0),
		comments: []
	});
};
export { parseAction, parseBinding, parseInterpolationExpression, parseSimpleBinding, parseTemplateBindings };
