import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
const snapshots = JSON.parse(
  fs.readFileSync("examples/spedizioni.fixture.json", "utf8"),
);
const base = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-demo-"));
const history: string[] = [];
try {
  for (const [index, snapshot] of snapshots.entries()) {
    const root = path.join(base, String(index), "spedizioni");
    for (const [file, content] of Object.entries(
      snapshot as Record<string, string>,
    )) {
      const dest = path.resolve(root, file);
      if (!dest.startsWith(root + path.sep)) throw Error("Invalid demo path");
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, content);
    }
    execFileSync(
      process.execPath,
      [
        "scripts/describe-skill.mts",
        root,
        ...history.flatMap((file) => ["--history", file]),
      ],
      { stdio: "inherit" },
    );
    history.push(path.join(root, "ai-setup.awdf"));
    if (index === snapshots.length - 1) {
      fs.mkdirSync("dist-demo", { recursive: true });
      fs.copyFileSync(path.join(root, "ai-setup.html"), "dist-demo/index.html");
      fs.copyFileSync(
        path.join(root, "ai-setup.awdf"),
        "dist-demo/spedizioni.awdf",
      );
    }
  }
} finally {
  fs.rmSync(base, { recursive: true, force: true });
}
