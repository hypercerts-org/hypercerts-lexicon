import { describe, expect, it } from "vitest";
import { ids, schemaDict } from "../generated/lexicons";
import * as BadgeAward from "../generated/types/app/certified/badge/award";
import * as BadgeDefinition from "../generated/types/app/certified/badge/definition";

// A membership badge says the subject is a listed member of the issuing
// account, which publishes the definition and its awards itself (TECH-959).
// These tests pin that `membership` is a known badgeType and that a
// self-issued definition and an award to a member validate.

const ISSUER_DID = "did:plc:ewvi7nxzyoun6zhxrhs64oiz";
const MEMBER_DID = "did:plc:2wco2e2ybeg2lwpfx3kqjsuv";
const VALID_CID = "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy";

describe("app.certified.badge membership", () => {
  it("publishes membership as a known badgeType", () => {
    const badgeType = schemaDict.AppCertifiedBadgeDefinition.defs.main.record.properties.badgeType;

    expect(badgeType.knownValues).toContain("membership");
  });

  it("accepts a membership definition that lists its issuer", () => {
    const result = BadgeDefinition.validateMain({
      $type: ids.AppCertifiedBadgeDefinition,
      badgeType: "membership",
      title: "Member",
      allowedIssuers: [{ did: ISSUER_DID }],
      createdAt: "2026-12-02T00:00:00.000Z",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.value.badgeType).toBe("membership");
    }
  });

  it("accepts a membership award with a role note and an end date", () => {
    const result = BadgeAward.validateMain({
      $type: ids.AppCertifiedBadgeAward,
      badge: {
        uri: `at://${ISSUER_DID}/app.certified.badge.definition/3kabc1`,
        cid: VALID_CID,
      },
      subject: { $type: "app.certified.defs#did", did: MEMBER_DID },
      note: "Treasurer",
      validUntil: "2027-06-01T00:00:00.000Z",
      createdAt: "2026-12-02T00:00:00.000Z",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.value.note).toBe("Treasurer");
      expect(result.value.validUntil).toBe("2027-06-01T00:00:00.000Z");
    }
  });
});
