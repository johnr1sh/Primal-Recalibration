import { spawnSync } from "node:child_process";

const result = spawnSync("npm", ["audit", "--json"], { encoding: "utf8" });
let report;
try {
  report = JSON.parse(result.stdout || "{}");
} catch {
  console.error("[dependency-audit] Could not parse npm audit output.");
  if (result.stderr) console.error(result.stderr);
  process.exit(0);
}
const vulnerabilities = Object.entries(report.vulnerabilities || {});
const totals = report.metadata?.vulnerabilities || {};
console.log("[dependency-audit] " + JSON.stringify({
  totals,
  dependencies: report.metadata?.dependencies,
  advisories: vulnerabilities.map(([name, item]) => ({
    name,
    severity: item.severity,
    isDirect: item.isDirect,
    range: item.range,
    fixAvailable: item.fixAvailable,
    via: (item.via || []).map(advisory => typeof advisory === "string" ? advisory : ({
      title: advisory.title,
      url: advisory.url,
      severity: advisory.severity,
      range: advisory.range,
      cwe: advisory.cwe,
      cvss: advisory.cvss
    }))
  }))
}));
