import { spawn } from "node:child_process";

const url = process.argv[2] ?? "http://localhost:8081";
const [comando, args] =
  process.platform === "win32"
    ? ["cmd", ["/c", "start", "", url]]
    : process.platform === "darwin"
      ? ["open", [url]]
      : ["xdg-open", [url]];

spawn(comando, args, { stdio: "ignore", detached: true }).unref();
