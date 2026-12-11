/**
 * The `context` param exists so prose the model drafted in thinking reaches the
 * user. It must render in the tool call, above the question.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import registerExtension from "../extensions/index.ts";

const tools = new Map<string, any>();
registerExtension({ registerTool: (def: any) => tools.set(def.name, def) } as never);
const theme = { fg: (_c: string, t: string) => t, bold: (t: string) => t };

function rendered(name: string, args: unknown): string {
	return tools.get(name).renderCall(args, theme, {}).render(200).join("\n");
}

for (const [name, args] of [
	["question", { question: "Which?", options: [{ label: "A" }] }],
	["questionnaire", { questions: [{ id: "q", prompt: "Which?", options: [{ value: "a", label: "A" }] }] }],
] as const) {
	test(`${name} renders context before the question`, () => {
		const out = rendered(name, { ...args, context: "Found 4 groups, 2 open points." });
		assert.match(out, /Found 4 groups, 2 open points\.[\s\S]*\b(question|questionnaire)\b/);
	});
}
