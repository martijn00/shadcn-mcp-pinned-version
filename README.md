# shadcn MCP returns shadcn@latest for a pinned CLI

Reproduction for [shadcn-ui/ui#13022](https://github.com/shadcn-ui/ui/issues/13022).

The shadcn MCP server builds every install command from a hardcoded `shadcn@latest` package spec. This project pins `shadcn` exactly in `devDependencies` and starts the MCP server from that pinned binary (`node_modules/.bin/shadcn mcp`), yet `get_add_command_for_items` tells the agent to run `pnpm dlx shadcn@latest add ...`. The agent then downloads and runs a CLI version the project never installed or reviewed, outside its lockfile.

Open it in StackBlitz: https://stackblitz.com/github/martijn00/shadcn-mcp-pinned-version

## Versions

- shadcn 4.24.1 (latest release, pinned exactly in `devDependencies`)
- @modelcontextprotocol/sdk 1.32.2
- Node.js 26.13.1, pnpm 12.14.0, macOS (Darwin 25.6.0)

## Steps

```sh
pnpm install
pnpm repro
```

`scripts/ask-mcp.mjs` starts `node_modules/.bin/shadcn mcp` over stdio with the MCP SDK client, calls the `get_add_command_for_items` tool for `@shadcn/button`, and prints the returned text. It exits with code 1 when the text contains `shadcn@latest`.

The project has a hand-written `components.json` so the CLI treats it as a shadcn project.

## Actual output

```text
Installed shadcn version: 4.24.1
MCP server: node_modules/.bin/shadcn mcp
get_add_command_for_items output:
pnpm dlx shadcn@latest add @shadcn/button

BUG: the command uses shadcn@latest, not shadcn@4.24.1 or the local binary.
```

## Expected output

The returned command uses the version of the running CLI or the project's installed binary, for example one of these:

```text
pnpm dlx shadcn@4.24.1 add @shadcn/button
pnpm exec shadcn add @shadcn/button
```

The same applies when the server is started as a pinned version without a local install, for example `pnpm dlx shadcn@4.24.1 mcp`: the returned commands should use `shadcn@4.24.1`.
