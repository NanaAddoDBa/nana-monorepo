import assert from "node:assert/strict";
import { cp, lstat, rm } from "node:fs/promises";
import path from "node:path";
import { appRoot, validate } from "./validate.mjs";

await validate();
const destination = path.resolve(appRoot, "dist");
assert.equal(path.dirname(destination), path.resolve(appRoot));
const existing = await lstat(destination).catch((error) => {
	if (error.code !== "ENOENT") throw error;
	return null;
});
assert(
	!existing?.isSymbolicLink(),
	"Refusing to replace a linked build directory",
);
await rm(destination, { recursive: true, force: true });
await cp(path.join(appRoot, "public"), destination, { recursive: true });
await validate(destination);
console.log(
	"Built the static invitation in dist/ without changing media files.",
);
