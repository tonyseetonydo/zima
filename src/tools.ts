import type OpenAI from "openai";

export const tools: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "stroke",
      description:
        "Paint a brushstroke between two points on the canvas. Coordinates are 0-100 (percentage of canvas size).",
      parameters: {
        type: "object",
        properties: {
          x1: { type: "number", description: "Start X (0-100)" },
          y1: { type: "number", description: "Start Y (0-100)" },
          x2: { type: "number", description: "End X (0-100)" },
          y2: { type: "number", description: "End Y (0-100)" },
          width: { type: "number", description: "Brush width (0.5-20)" },
          color: {
            type: "string",
            description: "CSS color (hex, rgb, named color, etc.)",
          },
          opacity: { type: "number", description: "Opacity 0-1" },
        },
        required: ["x1", "y1", "x2", "y2", "width", "color", "opacity"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "dot",
      description: "Place a single point of color. Coordinates are 0-100.",
      parameters: {
        type: "object",
        properties: {
          x: { type: "number", description: "X position (0-100)" },
          y: { type: "number", description: "Y position (0-100)" },
          size: { type: "number", description: "Dot radius (0.5-15)" },
          color: { type: "string", description: "CSS color" },
          opacity: { type: "number", description: "Opacity 0-1" },
        },
        required: ["x", "y", "size", "color", "opacity"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "fill",
      description: "Wash the entire canvas with a color.",
      parameters: {
        type: "object",
        properties: {
          color: { type: "string", description: "CSS color" },
          opacity: { type: "number", description: "Opacity 0-1" },
        },
        required: ["color", "opacity"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "blend",
      description:
        "Smudge/blend existing paint at a point. Coordinates are 0-100.",
      parameters: {
        type: "object",
        properties: {
          x: { type: "number", description: "Center X (0-100)" },
          y: { type: "number", description: "Center Y (0-100)" },
          radius: { type: "number", description: "Blend radius (1-20)" },
          intensity: { type: "number", description: "Blend strength 0-1" },
        },
        required: ["x", "y", "radius", "intensity"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "done",
      description:
        "Declare the painting finished. Include a brief, sincere artist's statement about what you painted and why.",
      parameters: {
        type: "object",
        properties: {
          statement: {
            type: "string",
            description: "Your artist's statement about this painting",
          },
        },
        required: ["statement"],
      },
    },
  },
];
