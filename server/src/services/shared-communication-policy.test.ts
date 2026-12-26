import { readFile } from "node:fs/promises";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadSharedCommunicationPolicy } from "./shared-communication-policy.js";

afterEach(() => vi.unstubAllEnvs());

describe("bundled communication policy", () => {
  it("loads the shipped reply policy with no instance configuration", async () => {
    vi.stubEnv("SOMA_ADP_SHARED_COMMUNICATION_POLICY_PATH", undefined);
    const expected = await readFile(new URL("../../../skills/soma-adp/soma-personality.md", import.meta.url), "utf8");
    const policy = await loadSharedCommunicationPolicy();
    expect(policy).toBe(expected.trim());
    expect(policy).toContain("Call the Soma ADP app **Soma** in replies.");
    expect(policy).toContain("Use the actual names of other apps and integrations when relevant.");
    expect(policy).toContain("leave the current task's title, ID, and link in the app header");
    expect(policy).toContain("Link a deliverable, decision, or separate task when the recipient needs to open it or asks for the link.");
    expect(policy).toContain("Managers and the CEO speak for the work they own");
    expect(policy).toContain("Keep Worker assignments, corrections, and review evidence in the task record");
    expect(policy).toContain("Use status labels or nicknames only when explicitly requested");
    expect(policy).toContain("unsolicited nicknames");
    expect(policy).toContain("compact Markdown table");
    expect(policy).toContain("ordinary, natural conversational prose by default");
    expect(policy).toContain("Caveman is explicit opt-in only");
    expect(policy).toContain("If independent authorized work remains, keep working quietly");
    expect(policy).toContain("end the reply with a specific question that makes the decision easy");
    expect(policy).toContain("When finished, give the verified result and a useful next recommendation when one exists; then stop.");
    expect(policy).toContain("Preserve existing approval, authority, safety, budget and deployment boundaries.");
    expect(policy).not.toContain("Every reply other than a completion note");
    expect(policy).toContain("use complete sentences");
  });

  it("uses the bundled policy when an old installer still sets an external path", async () => {
    const bundled = await loadSharedCommunicationPolicy();
    vi.stubEnv("SOMA_ADP_SHARED_COMMUNICATION_POLICY_PATH", "/missing-legacy-policy/AGENTS.md");
    expect(await loadSharedCommunicationPolicy()).toBe(bundled);
  });
});
