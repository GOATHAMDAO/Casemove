// protobufjs loads "long" with a hidden require() that webpack cannot see. It
// works next to node_modules, but not in the installed app. Without "long",
// 64-bit request IDs are rounded, so replies from Steam are never matched and
// every sign-in request times out. protobufjs also accepts a global Long.
// Keep this import first in main.ts, before any Steam library.
const LongModule = require('long');

(global as any).Long = LongModule.default || LongModule;
