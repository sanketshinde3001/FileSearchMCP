import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "fs/promises";

const server = new Server(
  {
    name: "file-search-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_in_file",
        description: "Search for a keyword in a file and return matching lines with line numbers",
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
          },
          required: ["filepath", "keyword"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "search_in_file") {
    try {
      const { filepath, keyword, caseSensitive = false } = args as any;

      const fileContent = await fs.readFile(filepath, "utf-8");
      const lines = fileContent.split("\n");

      const matches = [];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const searchLine = caseSensitive ? line : line.toLowerCase();
        const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();

        if (searchLine.includes(searchKeyword)) {
          matches.push({
            lineNumber: i + 1,
            content: line.trim(),
          });
        }
      }

      const result = {
        file: filepath,
        keyword: keyword,
        caseSensitive: caseSensitive,
        totalMatches: matches.length,
        matches: matches,
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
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

  throw new Error(`Unknown tool: ${name}`);
});

async function startServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("File search MCP server running");
}

startServer().catch(console.error);
