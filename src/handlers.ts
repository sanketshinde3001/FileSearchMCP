import { searchInFile } from "./fileOperations.js";

export async function handleToolCall(toolName: string, args: any) {
  try {
    if (toolName === "search_in_file") {
      const result = await searchInFile(args);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${toolName}`);
  } catch (error: any) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
}
