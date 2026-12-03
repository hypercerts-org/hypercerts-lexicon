import { describe, expect, it } from "vitest";
import { schemaDict } from "../generated/lexicons";

// knownValues are not enforced by validation, so a definition with
// badgeType "membership" validates either way; this pins that `membership`
// is published as a known badgeType (TECH-959).
describe("app.certified.badge.definition membership", () => {
  it("publishes membership as a known badgeType", () => {
    const badgeType = schemaDict.AppCertifiedBadgeDefinition.defs.main.record.properties.badgeType;

    expect(badgeType.knownValues).toContain("membership");
  });
});
