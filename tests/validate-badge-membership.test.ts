import { describe, expect, it } from "vitest";
import { schemaDict } from "../generated/lexicons";

// A membership badge says an award's subject, an account DID, is a member of
// the issuing account (TECH-959). knownValues are not enforced by validation, so
// a record with badgeType "membership" validates with or without this change;
// what this pins is that `membership` is published as a known badgeType.

describe("app.certified.badge.definition membership", () => {
  it("publishes membership as a known badgeType", () => {
    const badgeType = schemaDict.AppCertifiedBadgeDefinition.defs.main.record.properties.badgeType;

    expect(badgeType.knownValues).toContain("membership");
  });
});
