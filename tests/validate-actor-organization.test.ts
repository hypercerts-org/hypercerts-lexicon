import { describe, expect, it } from "vitest";
import { ids, validate } from "../generated/lexicons.js";
import * as Organization from "../generated/types/app/certified/actor/organization.js";

describe("app.certified.actor.organization", () => {
  it("should accept a minimal valid record (only required createdAt)", () => {
    const result = Organization.validateMain({
      $type: ids.AppCertifiedActorOrganization,
      createdAt: "2024-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("should accept record with visibility set to 'public'", () => {
    const result = Organization.validateMain({
      $type: ids.AppCertifiedActorOrganization,
      visibility: "public",
      createdAt: "2024-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.value.visibility).toBe("public");
    }
  });

  it("should accept record with visibility set to 'unlisted'", () => {
    const result = Organization.validateMain({
      $type: ids.AppCertifiedActorOrganization,
      visibility: "unlisted",
      createdAt: "2024-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.value.visibility).toBe("unlisted");
    }
  });

  it("should accept record with inline longDescription (descriptionString)", () => {
    const result = Organization.validateMain({
      $type: ids.AppCertifiedActorOrganization,
      longDescription: {
        $type: "org.hypercerts.defs#descriptionString",
        value: "Our mission is to restore mangrove ecosystems worldwide.",
      },
      createdAt: "2024-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("should accept record with all optional fields populated", () => {
    const result = Organization.validateMain({
      $type: ids.AppCertifiedActorOrganization,
      organizationType: ["nonprofit", "ngo"],
      urls: [{ url: "https://example.org", label: "Website" }],
      foundedDate: "2010-01-01T00:00:00.000Z",
      longDescription: {
        $type: "org.hypercerts.defs#descriptionString",
        value: "Full org description in markdown.",
      },
      visibility: "public",
      createdAt: "2024-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("should accept legalName, logo, publicEmail and additionalLocations", () => {
    const locationRef = (n: number) => ({
      uri: `at://did:plc:example/app.certified.location/3kabc${n}`,
      cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
    });
    const result = Organization.validateMain({
      $type: ids.AppCertifiedActorOrganization,
      legalName: "Acme Social Enterprises Ltd.",
      logo: {
        $type: "org.hypercerts.defs#uri",
        uri: "https://example.org/logo-horizontal.png",
      },
      publicEmail: "hello@example.org",
      location: locationRef(1),
      additionalLocations: [locationRef(2), locationRef(3)],
      createdAt: "2024-01-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.value.legalName).toBe("Acme Social Enterprises Ltd.");
      expect(result.value.publicEmail).toBe("hello@example.org");
      expect(result.value.additionalLocations).toHaveLength(2);
    }
  });

  it("should reject publicEmail longer than 254 bytes", () => {
    const result = validate(
      {
        publicEmail: `${"a".repeat(250)}@example.org`,
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      ids.AppCertifiedActorOrganization,
      "main",
      false,
    );
    expect(result.success).toBe(false);
  });

  it("should reject additionalLocations entries that are not strong references", () => {
    const result = validate(
      {
        additionalLocations: [{ uri: "at://did:plc:example/app.certified.location/3kabc1" }],
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      ids.AppCertifiedActorOrganization,
      "main",
      false,
    );
    expect(result.success).toBe(false);
  });

  it("should reject record missing required createdAt", () => {
    const result = validate(
      { organizationType: ["nonprofit"] },
      ids.AppCertifiedActorOrganization,
      "main",
      false,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBeDefined();
    }
  });

  it("should reject record with invalid createdAt format", () => {
    const result = validate(
      {
        createdAt: "not-a-datetime",
      },
      ids.AppCertifiedActorOrganization,
      "main",
      false,
    );
    expect(result.success).toBe(false);
  });

  describe("heldForClaim", () => {
    it("should accept heldForClaim with custodian only (self-custodied seeder)", () => {
      const result = Organization.validateMain({
        $type: ids.AppCertifiedActorOrganization,
        heldForClaim: {
          custodian: "did:plc:2pfslyh6q2lk46xqwshjd6sc",
        },
        createdAt: "2024-01-01T00:00:00.000Z",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.heldForClaim).toEqual({
          custodian: "did:plc:2pfslyh6q2lk46xqwshjd6sc",
        });
      }
    });

    it("should accept heldForClaim with did:web custodian and separate seededBy partner", () => {
      const result = Organization.validateMain({
        $type: ids.AppCertifiedActorOrganization,
        visibility: "unlisted",
        heldForClaim: {
          custodian: "did:web:claim.hypercerts.org",
          seededBy: "did:plc:7ffezlhobzihdt3nbazysgvr",
        },
        createdAt: "2024-01-01T00:00:00.000Z",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.visibility).toBe("unlisted");
        expect(result.value.heldForClaim).toEqual({
          custodian: "did:web:claim.hypercerts.org",
          seededBy: "did:plc:7ffezlhobzihdt3nbazysgvr",
        });
      }
    });

    it("should reject heldForClaim missing required custodian", () => {
      const result = validate(
        {
          heldForClaim: {
            seededBy: "did:plc:7ffezlhobzihdt3nbazysgvr",
          },
          createdAt: "2024-01-01T00:00:00.000Z",
        },
        ids.AppCertifiedActorOrganization,
        "main",
        false,
      );
      expect(result.success).toBe(false);
    });

    it("should reject heldForClaim with invalid DID in custodian or seededBy", () => {
      for (const heldForClaim of [
        { custodian: "not-a-did" },
        { custodian: "" },
        { custodian: "did:plc:2pfslyh6q2lk46xqwshjd6sc", seededBy: "not-a-did" },
      ]) {
        const result = validate(
          {
            heldForClaim,
            createdAt: "2024-01-01T00:00:00.000Z",
          },
          ids.AppCertifiedActorOrganization,
          "main",
          false,
        );
        expect(result.success).toBe(false);
      }
    });
  });
});
