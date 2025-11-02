export const TOOL_DEFINITIONS = [
  {
    name: "search_in_file",
    description:
      "Advanced file search with whole word matching, context lines, and line range filtering",
    inputSchema: {
      type: "object",
      properties: {
        filepath: {
          type: "string",
          description: "Path to the file to search in",
        },
        keyword: {
          type: "string",
          description: "Keyword to search for",
        },
        caseSensitive: {
          type: "boolean",
          description: "Whether search should be case-sensitive",
          default: false,
        },
        wholeWord: {
          type: "boolean",
          description: "Match whole words only",
          default: false,
        },
        contextLines: {
          type: "number",
          description: "Number of context lines to show before and after each match",
          default: 0,
        },
        startLine: {
          type: "number",
          description: "Start searching from this line number",
          default: 1,
        },
        endLine: {
          type: "number",
          description: "Stop searching at this line number",
        },
      },
      required: ["filepath", "keyword"],
    },
  },
];
