import { execFileSync } from "node:child_process";

export default function globalSetup() {
  execFileSync(
    "npx",
    ["prisma", "db", "push", "--force-reset", "--skip-generate"],
    {
      env: { ...process.env, DATABASE_URL: "file:./test.db" },
      stdio: "inherit",
      shell: process.platform === "win32",
    },
  );
}
