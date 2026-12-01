// Opens text and code files from Cmd-clicked terminal paths in VS Code, at the clicked
// line and column when the path has them. Remote paths and anything else pass through
// to the usual opener.

import { exec } from "herdr";

const CODE = "/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code";

export async function handleLink({ link, source }) {
  if (link.kind !== "file" || !link.path || source.machine) return "pass";
  const at = link.line ? `${link.path}:${link.line}${link.column ? `:${link.column}` : ""}` : link.path;
  try {
    const r = await exec(CODE, ["--goto", at], { timeout: 15000 });
    if (r.code === 0) return "handled";
  } catch {}
  // The app bundle moved or its CLI failed: open the file in VS Code without a line.
  const r = await exec("open", ["-a", "Visual Studio Code", link.path]);
  return r.code === 0 ? "handled" : "pass";
}

