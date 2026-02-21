import OpenAI from "openai";
import { tools } from "./tools";
import { SYSTEM_PROMPT, buildUserMessage } from "./prompt";

const apiKey = process.env.XAI_API_KEY;
if (!apiKey) {
  console.error("\n  ERROR: XAI_API_KEY is not set.\n");
  console.error("  Create a .env file with your key:");
  console.error("    XAI_API_KEY=xai-your-key-here\n");
  console.error("  Or export it directly:");
  console.error("    export XAI_API_KEY=xai-your-key-here\n");
  process.exit(1);
}

const client = new OpenAI({
  apiKey,
  baseURL: "https://api.x.ai/v1",
});

export function paint(prompt?: string): ReadableStream {
  const userMessage = buildUserMessage(prompt);

  return new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      try {
        let messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ];

        let painting = true;

        while (painting) {
          const response = await client.chat.completions.create({
            model: "grok-4-1-fast-non-reasoning",
            max_tokens: 16384,
            tools,
            messages,
          });

          const choice = response.choices[0];
          const message = choice.message;

          messages.push(message);

          if (message.tool_calls && message.tool_calls.length > 0) {
            for (const toolCall of message.tool_calls) {
              const name = toolCall.function.name;
              const input = JSON.parse(toolCall.function.arguments);

              if (name === "done") {
                send("done", input);
                painting = false;
              } else {
                send("brush", { tool: name, ...input });
              }

              messages.push({
                role: "tool",
                tool_call_id: toolCall.id,
                content:
                  name === "done" ? "Painting complete." : "Stroke applied.",
              });
            }
          }

          if (choice.finish_reason === "stop") {
            painting = false;
          }
        }
      } catch (err: any) {
        const msg =
          err.status === 401
            ? "Invalid API key. Check your XAI_API_KEY in .env"
            : err.status === 429
              ? "Rate limited. Wait a moment and try again."
              : err.message ?? "Something went wrong";
        send("error", { message: msg });
      }

      controller.close();
    },
  });
}
