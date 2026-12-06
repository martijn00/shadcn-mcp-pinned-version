import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const root = process.cwd();
const installed = JSON.parse(
  readFileSync(join(root, "node_modules/shadcn/package.json"), "utf8"),
).version;
const bin = join(
  root,
  "node_modules/.bin",
  process.platform === "win32" ? "shadcn.cmd" : "shadcn",
);

const transport = new StdioClientTransport({
  command: bin,
  args: ["mcp"],
  cwd: root,
  stderr: "inherit",
});
const client = new Client({ name: "repro", version: "0.0.0" });
await client.connect(transport);

const result = await client.callTool({
  name: "get_add_command_for_items",
  arguments: { items: ["@shadcn/button"] },
});
await client.close();

const text = result.content
  .filter((part) => part.type === "text")
  .map((part) => part.text)
  .join("\n");

console.log(`Installed shadcn version: ${installed}`);
console.log(`MCP server: node_modules/.bin/shadcn mcp`);
console.log("get_add_command_for_items output:");
console.log(text);

if (text.includes("shadcn@latest")) {
  console.log(
    `\nBUG: the command uses shadcn@latest, not shadcn@${installed} or the local binary.`,
  );
  process.exitCode = 1;
} else {
  console.log("\nOK: the command does not use shadcn@latest.");
}
