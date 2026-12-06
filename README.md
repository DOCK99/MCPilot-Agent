# MCPilot Diagnostics 0.2.0 Preview
Standalone local Linux diagnostics, Node.js 22+, no npm dependencies.
Four fixed tasks: kernel, uptime, disk-root, memory. No network transport,
remote access, arbitrary commands, service installation or privilege escalation.
Run as an ordinary user: bash install.sh
Run directly: node cli.mjs --list or node cli.mjs kernel.
Installation is per-user and refuses to overwrite an existing version.
Timeout: 3 seconds; combined output limit: 16 KiB.
Normal execution and validation tested; forced timeout and overflow not tested.
Not an upgrade of the production Presence or Management Agent.
