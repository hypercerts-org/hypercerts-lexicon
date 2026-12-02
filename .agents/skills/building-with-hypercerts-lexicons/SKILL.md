---
name: building-with-hypercerts-lexicons
description: Guide for building downstream applications on top of the @hypercerts-org/lexicon package. Use when creating apps that read/write Hypercerts records on the AT Protocol network.
license: MIT OR Apache-2.0
---

# Building with Hypercerts Lexicons

Guide for consuming `@hypercerts-org/lexicon` in downstream
applications that read and write Hypercerts data on AT Protocol.

## Important: Use Published Releases

**Do NOT depend on the `main` or development branches of the
`hypercerts-lexicon` git repository unless you have a very specific
need to do so, because they cannot provide any stability guarantees.**

Instead consume published, versioned releases:

- **For TypeScript / JavaScript projects** — install the npm package:
  ```bash
  npm install @hypercerts-org/lexicon @atproto/lex
  ```
- **For projects in other languages** — use [tagged GitHub
  releases](https://github.com/hypercerts-org/hypercerts-lexicon/releases).

Both npm releases and git tags follow [SemVer](https://semver.org/).
For npm, you can depend on a version range to receive compatible
updates automatically. For GitHub releases/tags, pin a specific tag
or upgrade manually to a newer compatible SemVer release.

Raw lexicons published on ATProto can also be consumed directly, but
they lack TypeScript types, SemVer guarantees, changelogs, and other
tooling provided by the packaged releases.

## Package Entry Points

The package exposes three entry points:

| Import path                        | What you get                                                                                                     | When to use                                                      |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `@hypercerts-org/lexicon`          | Lex-compatible record schemas and types for `@atproto/lex` (ESM), plus deep imports by NSID path                 | Creating, validating and typing records with `Client` (new code) |
| `@hypercerts-org/lexicon/legacy`   | The 1.x API: `@atproto/lex-cli` types, NSID constants, JSON lexicons, LexiconDoc objects, mappings, `validate()` | Existing 1.x code; deprecated, will be removed in a later major  |
| `@hypercerts-org/lexicon/lexicons` | Lightweight: schemas, `validate()`, `ids` only — no TS types                                                     | Runtime-only validation, smaller bundles                         |

Migrating from 1.x: change imports from `@hypercerts-org/lexicon` to
`@hypercerts-org/lexicon/legacy`. Names and behaviour are unchanged, and
`/legacy` still works with `require()`. Unlike `validate()`, `$safeParse`
requires the record's `$type`; add it to form or API data before checking:
`$safeParse({ $type: activity.$type, ...data })`.
The new names are long, so import each schema from its NSID path, which
also keeps bundles small:
`import * as activity from "@hypercerts-org/lexicon/org/hypercerts/claim/activity"`,
then use
`activity.$type` (was `ACTIVITY_NSID`), `activity.$safeParse(record)` and
`client.create(activity, …)`.

## Quick Start

```typescript
import { Client, currentDatetimeString } from "@atproto/lex";
import * as activity from "@hypercerts-org/lexicon/org/hypercerts/claim/activity";

const client = new Client(session); // an authenticated agent or session

// The schema types the record; client.create writes it to the repository.
await client.create(activity, {
  title: "Reforestation in Amazon Basin 2024",
  shortDescription: "Planted 5,000 native trees across 12 hectares",
  createdAt: currentDatetimeString(),
});

// Check data from elsewhere against the same schema. The record must
// include its $type, as records read from a repository do.
const result = activity.$safeParse(input);
if (!result.success) console.error(result.error);
```

## Record schemas and types

`@hypercerts-org/lexicon` exports lex-compatible schemas for the
modern [`@atproto/lex`](https://www.npmjs.com/package/@atproto/lex) client,
in lex's own layout: the NSID namespace tree (`app`, `com`, `org`, `pub`),
as in the `@atproto/lex` documentation. Use it to create, validate and type
records with `Client`. Import each schema from its NSID path:

```typescript
import { Client, currentDatetimeString } from "@atproto/lex";
import * as award from "@hypercerts-org/lexicon/app/certified/badge/award";
import * as activity from "@hypercerts-org/lexicon/org/hypercerts/claim/activity";
import type { Uri } from "@hypercerts-org/lexicon/org/hypercerts/defs";

const client = new Client(session); // an authenticated agent or session

await client.create(activity, {
  title: "Reforestation in the Amazon Basin 2026",
  shortDescription: "Planting native trees on degraded pasture.",
  createdAt: currentDatetimeString(),
});

type Activity = activity.Main; // the record type; Uri is another definition

const result = activity.$safeParse(input); // input must include $type
if (award.$isTypeOf(record)) {
  // record is a badge award
}
```

- **Names are NSIDs.** Every lexicon except permission sets sits at its
  NSID path. When the lexicon defines `main`, that definition is the schema
  and `.Main` its type; other definitions are named as in the lexicon.
- **Deep imports** use the NSID path without a file extension:
  `@hypercerts-org/lexicon/org/hypercerts/claim/activity` (the
  lexicon's module) or `.../activity.defs` (its definitions).
  `import * as activity` from the module gives the same schema as
  `org.hypercerts.claim.activity` from the root.
- **Prefer deep imports in libraries and bundled apps.** The root also
  exports the whole tree (`import { org } from "@hypercerts-org/lexicon"`),
  which is convenient in scripts, but it can pull far more into a bundle
  than the schemas you use. In an esbuild test, reading
  `org.hypercerts.claim.activity.$type` through the root bundled 31 KB of
  the package's 58 KB; the deep import bundled under 1 KB.
- **Published as ESM.** TypeScript resolves the types with
  `moduleResolution` `nodenext`, `node16` or `bundler` (not `node10`, which
  `@atproto/lex` does not support either).
- **`@atproto/lex` ^0.4.2** is a peer dependency. The range follows the
  `@atproto/lex` version the schemas are generated with.
- `OrgHypercertsClaimActivity` and similar namespaces in `/legacy` are the
  older `@atproto/lex-cli` types; they are not lex schemas and cannot be
  passed to `Client`.

## Legacy API (`/legacy`)

The 1.x API, unchanged: types and validators generated by the older
`@atproto/lex-cli` (each lexicon as a namespace such as
`OrgHypercertsClaimActivity` with `Main`, `isMain` and `validateMain`), the
`*_NSID` constants, the mapping objects (`HYPERCERTS_NSIDS`,
`HYPERCERTS_NSIDS_BY_TYPE`, `HYPERCERTS_LEXICON_DOC`, …) and the lexicon
documents, published as ESM and CommonJS. Deprecated: use the record
schemas above for new code. Only reach for it when maintaining 1.x code:

```typescript
import {
  ACTIVITY_NSID,
  OrgHypercertsClaimActivity,
  validate,
} from "@hypercerts-org/lexicon/legacy";

const activity: OrgHypercertsClaimActivity.Main = {
  $type: ACTIVITY_NSID,
  title: "My Impact Work",
  shortDescription: "...",
  createdAt: new Date().toISOString(),
};
const result = validate(activity, ACTIVITY_NSID, "main");
```

## Permission Sets (OAuth scopes)

To **write** Hypercerts, Hyperboards, or Certified records to a user's repo,
your app needs the user's authorization. AT Protocol grants this via OAuth
scopes: each collection write needs a `repo:<collection>?action=…` scope. Rather
than list every collection by hand, request a **permission set** — a published
bundle — with a single `include:` scope:

| Permission set NSID         | Grants write (create/update/delete) on     |
| --------------------------- | ------------------------------------------ |
| `org.hypercerts.authWrite`  | all `org.hypercerts.*` record collections  |
| `org.hyperboards.authWrite` | all `org.hyperboards.*` record collections |
| `app.certified.authWrite`   | all `app.certified.*` record collections   |

In your OAuth client's authorization request, ask for the set(s) you need:

```text
scope: include:org.hypercerts.authWrite
```

The user's PDS resolves the published set and expands it into the underlying
`repo:` scopes on the consent screen, where the user sees the set's plain-language
description (e.g. "Manage your Hypercerts data"). Notes:

- **One set per namespace, never combined.** A permission set may only reference
  its own namespace authority (atproto permission spec), so `org.hypercerts.*`,
  `org.hyperboards.*`, and `app.certified.*` each need their own set. An app
  needing more than one requests **each** `include:` scope.
- **Writes only.** These cover create/update/delete. **Reading** records needs no
  scope at all — atproto repo records are public.
- **`repo:` scopes carry no `aud`** — request the `include:` without an `?aud=`.
- These same published sets are also consumed by the Certified group service
  (CGS) when it expands an API key's `include:` scope — see the CGS integration
  guide.

## Lexicon Overview

### Claims — the core impact record

| Lexicon                     | NSID                                          | Purpose                                                                                                |
| --------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Activity**                | `org.hypercerts.claim.activity`               | The main hypercert record — title, description, contributors, work scope, timeframe, locations, rights |
| **Contribution**            | `org.hypercerts.claim.contribution`           | Details about a specific contribution: role, description, timeframe                                    |
| **Contributor Information** | `org.hypercerts.claim.contributorInformation` | Identity record: DID or URI identifier, display name, image                                            |
| **Rights**                  | `org.hypercerts.claim.rights`                 | Licensing terms (e.g. "CC BY-SA 4.0") attached to an activity                                          |

### Collections

| Lexicon        | NSID                        | Purpose                                                                                                                                  |
| -------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Collection** | `org.hypercerts.collection` | Named, weighted group of activities and/or other collections. Supports recursive nesting. Optional `tags` carry governed classification. |

### Features

| Lexicon     | NSID                            | Purpose                                                                                                                                                                 |
| ----------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Feature** | `org.hypercerts.entity.feature` | Subject record for non-agent things claims describe (zones, strata): identity, `description`, governed `tags`, optional `locations`, entity-level `sameAs`, `createdAt` |

### General Tags

| Lexicon | NSID                       | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tag** | `org.hypercerts.vocab.tag` | Governed vocabulary term with stable `key`, display `name`, category, optional `description`, `status` lifecycle, `supersededBy`, aliases, exact-match `sameAs` crosswalks, optional `broader` strong references to one or more directly broader terms, an optional `referenceDocument` URI or attached small blob that defines or motivates the term, and `createdAt`; referenced by `collection.tags` and `feature.tags` |

### Context — evidence, data, social verification

| Lexicon             | NSID                                     | Purpose                                                                                   |
| ------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Attachment**      | `org.hypercerts.context.attachment`      | Project updates, standalone updates by their author, reports, evidence, or other material |
| **Measurement**     | `org.hypercerts.context.measurement`     | Quantitative data point (metric + unit + value) linked to records                         |
| **Evaluation**      | `org.hypercerts.context.evaluation`      | Assessment with evaluators, summary, score, and supporting measurements                   |
| **Acknowledgement** | `org.hypercerts.context.acknowledgement` | Bidirectional link: confirms or rejects inclusion in another context                      |

### Work Scope

| Lexicon            | NSID                           | Purpose                                                                                     |
| ------------------ | ------------------------------ | ------------------------------------------------------------------------------------------- |
| **Tag**            | `org.hypercerts.workscope.tag` | Reusable scope atom with taxonomy support, aliases, linked ontologies                       |
| **CEL Expression** | `org.hypercerts.workscope.cel` | Structured work scope using [CEL](https://github.com/google/cel-spec) expressions over tags |

### Funding

| Lexicon     | NSID                             | Purpose                                                                                                                                                                                                                                                                                                                    |
| ----------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Receipt** | `org.hypercerts.funding.receipt` | Payment record: gross amount paid and/or net amount received, each with its own currency; one payment rail and network for the receipt; optional transaction ID and type (donation, match, grant). Sender is optional for anonymous funders; optional via names the intermediary that facilitated or processed the payment |

### Hyperboards — visual display layer

| Lexicon             | NSID                             | Purpose                                                                                    |
| ------------------- | -------------------------------- | ------------------------------------------------------------------------------------------ |
| **Board**           | `org.hyperboards.board`          | Visual wrapper around activity/collection with background, colors, per-contributor styling |
| **Display Profile** | `org.hyperboards.displayProfile` | Per-user visual defaults (avatar, hover image, video, URL). Singleton (`literal:self`)     |

### Certified — shared lexicons

| Lexicon              | NSID                               | Purpose                                                                                                                                                                                                       |
| -------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Location**         | `app.certified.location`           | Geographic reference via [Location Protocol](https://spec.decentralizedgeo.org)                                                                                                                               |
| **Profile**          | `app.certified.actor.profile`      | User profile: display name, bio, avatar, banner                                                                                                                                                               |
| **Organization**     | `app.certified.actor.organization` | Organization metadata: legal name, full logo, public email, legal structure, URLs, primary and additional locations, founding date, optional long description, discoverability visibility                     |
| **Badge Definition** | `app.certified.badge.definition`   | Defines a badge with type, title, icon, optional issuer allowlist                                                                                                                                             |
| **Badge Award**      | `app.certified.badge.award`        | Awards a badge to a user, project, or activity, with an optional validity window                                                                                                                              |
| **Badge Response**   | `app.certified.badge.response`     | Recipient accepts or rejects a badge award                                                                                                                                                                    |
| **EVM Link**         | `app.certified.link.evm`           | Verifiable ATProto DID to EVM wallet link via EIP-712 signature. Can additionally carry `signatures[]` for record provenance                                                                                  |
| **Follow**           | `app.certified.graph.follow`       | Social-graph follow: declares the author follows another account by DID. Schema-compatible with `app.bsky.graph.follow`                                                                                       |
| **Entity Follow**    | `app.certified.graph.entityFollow` | Social-graph follow for non-account entities (e.g. a record, by AT-URI without a CID). Account (DID) follows stay in `app.certified.graph.follow`; `subject` is an open union for future non-DID entity kinds |
| **Like**             | `app.certified.feed.like`          | Social feedback on any record (by strongRef); optional `via` credits the repost it was found through. Schema-compatible with `app.bsky.feed.like`                                                             |
| **Repost**           | `app.certified.feed.repost`        | Resurfaces any record (by strongRef) to the reposter's followers; optional `via` traces repost chains. Schema-compatible with `app.bsky.feed.repost`                                                          |

### Signatures — cryptographic attestation

| Lexicon             | NSID                            | Purpose                                                                                                                                                                                                                                                                                                                               |
| ------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Signature Defs**  | `app.certified.signature.defs`  | Shared type definitions. Provides `#list` (open union array of inline signatures and strongRefs to remote proofs), `#createdVia` (signed by the application that wrote this version of the record) and `#inline` (signed by the holder of `key`, in no stated role). Referenced by the `signatures` property on every record lexicon. |
| **Signature Proof** | `app.certified.signature.proof` | Remote attestation proof record holding the CID of attested content. Lives in the attestor's repository and is referenced from the attested record via `com.atproto.repo.strongRef`.                                                                                                                                                  |

All record lexicons carry an optional `signatures` property (a ref to `app.certified.signature.defs#list`). The on-the-wire shape, signing procedure, and verification procedure conform to Nick Gerakines' [ATProtocol Attestation Specification](https://tangled.org/strings/did:plc:cbkjy5n7bk3ax2wplmtjofq2/3m3fy2xuahc22) (see also the [accompanying blog post](https://ngerakines.leaflet.pub/3m3idxul5hc2r)): the signed input is the CID of the record (not its raw bytes), and CID generation injects a `$sig` object (the signature entry itself without its `signature` bytes, plus the DID of the repository that holds the record) so a signature covers its own `$type` and `key` and cannot be replayed across content versions or across repositories. ECDSA with the low-S variant per BIP-0062 is required; the signing curve (P-256 or K-256) is determined by the multicodec prefix of the verification method's `publicKeyMultibase`.

## Relationship Map

```text
CLAIMS
  activity ──────────┬──> collection <──┐  (recursive nesting)
  (the hypercert)    │       │          │
                     │       v          │
                     ├──> contribution          (role, timeframe)
                     ├──> contributorInformation (identity, image)
                     ├──> rights                (licensing terms)
                     └──> workScope
                            ├── cel ──> workscope/tag  (CEL expression over scope tags)
                            └── string          (free-form scope)

GENERAL TAGS
  collection ────────────> tag           (plain conjunctive classification)
  tag ───────────────────> tag           (broader / supersededBy)

FEATURES
  collection ────────────> feature       (features as collection items)
  feature ───────────────> location      (spatial representations)
  feature ───────────────> tag           (governed classification)

CONTEXT
  attachment ────────────> any record (activity, evaluation, …)
  measurement ───────────> any record (activity, …)
  evaluation ────────────> any record (activity, measurement, …)
                  └──────> measurement
  acknowledgement ───────> any record  (bidirectional)

FUNDING
  receipt ───────────────> activity    (from funder -> to recipient)

HYPERBOARDS
  board ─────────────────> activity / collection
    └── contributorConfig > contributorInformation
  displayProfile           (per-user visual defaults)

CERTIFIED
  location                 (geo coordinates, GeoJSON, H3, …)
  link/evm                 (ATProto DID <-> EVM wallet link)
  actor/profile            (user profile)
  actor/organization       (org metadata)
  badge/response ──> badge/award ──> badge/definition
  graph/follow ───────────> account DID (social follow)
  graph/entityFollow ─────> record (by AT-URI) (non-account follow)
  feed/like ──────────────> record (by strongRef) (social like)
  feed/repost ────────────> record (by strongRef) (social repost)
  signature/defs           (shared #list, #inline and #createdVia defs)
  signature/proof          (remote attestation proof record)

  Every record lexicon also carries an optional `signatures` array
  referencing app.certified.signature.defs#list (not drawn — the
  arrow would fan out identically from every record).
```

Every arrow is a `strongRef` or union reference stored on AT Protocol.

## Common Patterns

These examples use the record schemas. `client` is an authenticated
`Client`, as in the [Quick Start](#quick-start). `client.create` sets the
record's `$type` from the schema; pass `{ validateRequest: true }` as its
third argument to also validate the record before it is written.

### Creating an Activity (Hypercert)

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as activity from "@hypercerts-org/lexicon/org/hypercerts/claim/activity";

await client.create(activity, {
  title: "Mangrove Restoration in Mombasa",
  shortDescription: "Restored 3 hectares of mangrove forest",
  workScope: {
    $type: "org.hypercerts.workscope.cel",
    expression:
      "scope.hasAll(['mangrove_restoration']) && location.country == 'KE'",
    usedTags: [
      {
        uri: "at://did:plc:alice/org.hypercerts.workscope.tag/3k2abc",
        cid: "...",
      },
    ],
    version: "v1",
    createdAt: currentDatetimeString(),
  },
  startDate: "2024-01-01T00:00:00Z",
  endDate: "2024-12-31T23:59:59Z",
  createdAt: currentDatetimeString(),
});
```

### Creating a Collection

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as collection from "@hypercerts-org/lexicon/org/hypercerts/collection";

await client.create(collection, {
  type: "project",
  title: "Carbon Offset Initiative",
  shortDescription: "Activities focused on carbon reduction",
  items: [
    {
      itemIdentifier: {
        uri: "at://did:plc:alice/org.hypercerts.claim.activity/3k2abc",
        cid: "...",
      },
    },
    // Collections can contain other collections (recursive nesting):
    {
      itemIdentifier: {
        uri: "at://did:plc:carol/org.hypercerts.collection/4m5ghi",
        cid: "...",
      },
    },
  ],
  createdAt: currentDatetimeString(),
});
```

### Creating an Acknowledgement

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as acknowledgement from "@hypercerts-org/lexicon/org/hypercerts/context/acknowledgement";

await client.create(acknowledgement, {
  subject: {
    uri: "at://did:plc:bob/org.hypercerts.claim.activity/3k2abc",
    cid: "bafy...",
  },
  // context is a union — use $type to specify the variant
  context: {
    $type: "com.atproto.repo.strongRef",
    uri: "at://did:plc:alice/org.hypercerts.collection/7x9def",
    cid: "bafy...",
  },
  acknowledged: true, // false to reject
  createdAt: currentDatetimeString(),
});
```

### Creating a Location Record

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as location from "@hypercerts-org/lexicon/app/certified/location";

await client.create(location, {
  lpVersion: "1.0",
  srs: "http://www.opengis.net/def/crs/OGC/1.3/CRS84",
  locationType: "coordinate-decimal",
  location: {
    $type: "app.certified.location#string",
    string: "-3.4653, -62.2159",
  },
  name: "Amazon Research Station",
  createdAt: currentDatetimeString(),
});
```

For `country-code` locations, use a valid uppercase ISO 3166-1 alpha-2 code
such as `CH`. Do not use lowercase codes, alpha-3 codes, country names, or
subdivision codes. Lexicon validation does not verify ISO registry membership,
so producers must emit valid codes and consumers should validate them. Although
`srs` is required, it has no meaning for country codes and consumers must ignore
it.

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as location from "@hypercerts-org/lexicon/app/certified/location";

await client.create(location, {
  lpVersion: "1.0",
  srs: "http://www.opengis.net/def/crs/OGC/1.3/CRS84",
  locationType: "country-code",
  location: {
    $type: "app.certified.location#string",
    string: "CH",
  },
  name: "Switzerland",
  createdAt: currentDatetimeString(),
});
```

### Following another account

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as follow from "@hypercerts-org/lexicon/app/certified/graph/follow";

await client.create(follow, {
  // DID of the account being followed (any valid DID — did:plc, did:web, etc.)
  subject: "did:plc:ewvi7nxzyoun6zhxrhs64oiz",
  createdAt: currentDatetimeString(),
  // Optional `via` strongRef — set when the follow was mediated by another
  // record (e.g. a starter-pack-style curated list). Omit for direct follows.
  // via: {
  //   uri: "at://did:plc:ewvi7nxzyoun6zhxrhs64oiz/app.certified.graph.starterpack/3k2abc",
  //   cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
  // },
});
```

`app.certified.graph.follow` mirrors `app.bsky.graph.follow` (same
key strategy and fields including the optional `via` strongRef), so
feed-builders and view services can index it with the same logic
they already use for Bluesky follows.

### Following a Non-Account Entity

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as entityFollow from "@hypercerts-org/lexicon/app/certified/graph/entityFollow";

await client.create(entityFollow, {
  // subject is a union — use $type to specify the variant
  subject: {
    $type: "app.certified.defs#recordSubject",
    uri: "at://did:plc:alice/org.hypercerts.claim.activity/3k2abc",
  },
  createdAt: currentDatetimeString(),
  // Optional `via` strongRef — same semantics as on `app.certified.graph.follow`.
  // via: {
  //   uri: "at://did:plc:alice/app.certified.graph.starterpack/3k2abc",
  //   cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
  // },
});
```

`app.certified.graph.entityFollow` is the sibling of
`app.certified.graph.follow` for following anything that is not an
account — accounts (DIDs) stay in `app.certified.graph.follow`. The
only subject variant today is `app.certified.defs#recordSubject`, a
record referenced by AT-URI (DID form, no CID) so the follow survives
later updates to the record; `subject` is an open union so future
non-DID entity kinds can be added non-breakingly.

### Liking and Reposting a Record

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as like from "@hypercerts-org/lexicon/app/certified/feed/like";
import * as repost from "@hypercerts-org/lexicon/app/certified/feed/repost";

await client.create(repost, {
  // strongRef to any record; the CID pins the version being reposted
  subject: {
    uri: "at://did:plc:alice/org.hypercerts.claim.activity/3k2abc",
    cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
  },
  createdAt: currentDatetimeString(),
});

await client.create(like, {
  subject: {
    uri: "at://did:plc:alice/org.hypercerts.claim.activity/3k2abc",
    cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
  },
  createdAt: currentDatetimeString(),
  // Optional `via` strongRef — the repost through which the subject was
  // encountered. Omit for likes made directly on the subject.
  // via: {
  //   uri: "at://did:plc:bob/app.certified.feed.repost/3k2def",
  //   cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
  // },
});
```

`app.certified.feed.like` and `app.certified.feed.repost` mirror
`app.bsky.feed.like` and `app.bsky.feed.repost` (same key strategy and
fields including the optional `via` strongRef). A like is social
feedback only — not an evaluation or acknowledgement. Count likes and
reposts by `subject.uri`, not by the full strongRef, so edits to the
subject do not split the count.

### Linking an EVM Wallet

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as evm from "@hypercerts-org/lexicon/app/certified/link/evm";

await client.create(evm, {
  address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  proof: {
    $type: "app.certified.link.evm#eip712Proof",
    signature: "0xabc123...",
    message: {
      $type: "app.certified.link.evm#eip712Message",
      did: "did:plc:alice",
      evmAddress: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
      chainId: "1",
      timestamp: "1709500000",
      nonce: "0",
    },
  },
  createdAt: currentDatetimeString(),
});
```

### Creating an Attachment

Attachments may include up to 20 `tags` strong references to
`org.hypercerts.vocab.tag` records. All tags apply simultaneously (logical
AND), without ordering, weighting, negation, or inheritance. Tags classify
the attachment; they do not establish verification or evidence quality.

Optional `capturedAt` records when the attached material was captured (for
example, when a photo was taken), separately from `createdAt`, the record's
creation time. It is a standard atproto `datetime`, so it must include timezone
information (`Z` or an offset such as `+12:00`). If only a local time without
offset or only a date is known, omit the field rather than inventing an offset.
Also omit it for multi-capture material without one truthful shared value; it
is not a coverage interval. See [capture-time design notes](../../../docs/design/attachment-capture-time.md).

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as attachment from "@hypercerts-org/lexicon/org/hypercerts/context/attachment";

await client.create(attachment, {
  title: "Field Survey Report",
  contentType: "report",
  subjects: [
    {
      uri: "at://did:plc:alice/org.hypercerts.claim.activity/abc123",
      cid: "...",
    },
  ],
  // content items are a union — use $type to specify the variant
  content: [
    {
      $type: "org.hypercerts.defs#uri",
      uri: "https://example.com/reports/survey-2024.pdf",
    },
    { $type: "org.hypercerts.defs#uri", uri: "ipfs://Qm..." },
  ],
  shortDescription: "Quarterly field survey documenting project progress",
  langs: ["en"],
  createdAt: currentDatetimeString(),
});
```

### Standalone updates and posts

A standalone update by its author, a personal or organization post that is
not about any particular project, is an attachment whose `subjects` point at
the author's own `app.certified.actor.profile`: an update about the author.
People and organizations both use their profile record. Project updates are
the same record with `subjects` pointing at the project or activity. One
record type carries both, so a feed, a like, a repost, or a translation works
the same way for either. Use `contentType: "update"` for narrative updates;
the documentary kinds (`report`, `audit`, `evidence`, `testimonial`,
`methodology`) are for material about the subjects. A profile is edited over
time, so match a profile subject by its `uri`, not its `cid`.

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as attachment from "@hypercerts-org/lexicon/org/hypercerts/context/attachment";

await client.create(attachment, {
  title: "Primeras lluvias en el vivero",
  contentType: "update",
  // the author's own profile: an update about the author
  subjects: [
    {
      uri: "at://did:plc:alice/app.certified.actor.profile/self",
      cid: "...",
    },
  ],
  shortDescription: "Las plántulas de encino ya tienen hojas nuevas.",
  description: {
    $type: "org.hypercerts.defs#descriptionString",
    value: "Después de tres semanas de sequía, las primeras lluvias...",
  },
  content: [
    {
      $type: "org.hypercerts.defs#uri",
      uri: "https://example.com/photos/vivero-octubre.jpg",
    },
  ],
  createdAt: currentDatetimeString(),
});
```

### Comments

A comment is an attachment with `contentType: "comment"` whose `subjects`
point at the record it comments on: an update, an activity, or another
comment.

### Membership badges

A badge definition with `badgeType: "membership"` says that an award's
subject, an account DID, is a member of the issuing account; `affiliation` is
a looser association. The account publishes the definition and its awards
itself, and lists its own DID in `allowedIssuers`.

- **Issuer.** The lexicon only declares `allowedIssuers`. Accept a membership
  award only if its author is the definition's author (the account in the
  award's `badge.uri`) and, when `allowedIssuers` is present, is listed in it.
  For a membership badge, a present `allowedIssuers` list, even an empty one,
  is authoritative: an empty list means no one may issue it; an omitted list
  means anyone may, subject to the author check. This documents membership
  only; other badge types are unchanged.
- **Role.** An award's `note` may carry the member's role, as display text
  only: it grants no permissions.
- **End.** Set `validUntil` to end a membership and keep the record of it.
  Delete the award only to withdraw it entirely.
- **Consent.** Consent is an `app.certified.badge.response` in the member's
  own repo. Find responses by the award's `uri` and count only those authored
  by the award's subject. Whichever award version each names, the one with
  the latest `createdAt` (ties: the greater record key) is the answer, and
  only `response: "accepted"` is consent. Ending the membership or changing
  the role edits the award, so its `cid` no longer matches the response's
  `badgeAward.cid`; neither edit needs a new response. An accepted response
  is consent to membership of that issuer, not to a particular role text: the
  issuer can change the `note` later, and the member's recourse is a new
  `rejected` response.
- **Display.** Show a membership as the member's only after they have
  accepted it. Any account can publish its own membership definition and
  award it to anyone; the issuer rule does not stop that.

### Recording a Funding Receipt

```typescript
import { currentDatetimeString } from "@atproto/lex";
import * as receipt from "@hypercerts-org/lexicon/org/hypercerts/funding/receipt";

await client.create(receipt, {
  // to and from are unions — use $type to specify the variant
  to: { $type: "app.certified.defs#did", did: "did:plc:recipient" },
  via: { $type: "app.certified.defs#did", did: "did:plc:platform" }, // optional: intermediary that facilitated or processed the payment
  type: "donation", // optional: donation, match or grant
  amount: "1000.00", // gross the sender paid, before fees; omit if unknown
  currency: "USDC",
  netAmount: "998.50", // optional: what the recipient received
  netCurrency: "USDC", // set with netAmount
  paymentRail: "onchain",
  paymentNetwork: "eip155:1", // CAIP-2 chain ID; a tx hash needs its chain
  transactionId: "0xabc...",
  for: {
    uri: "at://did:plc:alice/org.hypercerts.claim.activity/abc123",
    cid: "bafyreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy",
  },
  occurredAt: currentDatetimeString(),
  createdAt: currentDatetimeString(),
});
```

### Attaching Cryptographic Signatures

Any record can carry an optional `signatures` array. Each signature's
`$type` says what it attests, and the types can be combined:

1. **`app.certified.signature.defs#createdVia`** — the application that
   wrote this version of the record signs it inline. It means "written
   through this application", not "this application vouches for the
   content". Feeds and indexers can filter on it. Any change outside
   `signatures` breaks it; the application that makes the change replaces
   it with its own. A record carries at most one; applications enforce this, the lexicon does not.
2. **`app.certified.signature.defs#inline`** — signed by the holder of
   `key`. It says only that the key holder signed this version of the
   record, not in what role.
3. **Remote attestations** — references to
   `app.certified.signature.proof` records in other repositories via
   `com.atproto.repo.strongRef`.

The union is open. An application can define its own signature type in
its own namespace, and consumers ignore types they do not recognize.

Every inline signature is computed over a temporary `$sig` object: the
signature entry itself without its `signature` bytes, plus the DID of
the repository that holds the record. The signature therefore covers
the entry's `$type` (its meaning) and `key`.

> **Key management.** The platform signing keypair is a long-lived
> identity, not a per-record artefact. It MUST be generated once,
> persisted in secure storage (HSM, KMS, sealed secret, etc.), and
> reused across every signed record so that the public key resolved
> from the `key` DID-URL stays stable for verifiers. Generating a
> fresh keypair per signature (the "throwaway key" anti-pattern)
> defeats verification: nobody can confirm that two records came from
> the same signer, and the `did:key:` in `key` will not match
> anything any verifier has previously seen or pinned.

**Step 1: load (or create on first run) the platform signing
keypair.** Use `exportable: true` so the private key bytes can be
written to your secret store, then reload them on every subsequent
process start. The example below performs an in-memory round trip via
`export()` / `import()` to demonstrate the API surface — in
production, replace the round trip with real reads and writes against
your KMS / sealed-secret store:

```typescript
import { Secp256k1Keypair } from "@atproto/crypto";

// First-run bootstrap: generate, export, persist.
const fresh = await Secp256k1Keypair.create({ exportable: true });
const privateKeyBytes = await fresh.export(); // 32 raw bytes
// e.g. await kms.putSecret("hypercerts/platform-signing-key", privateKeyBytes);

// Every subsequent process load: read bytes from the store and rehydrate.
// e.g. const privateKeyBytes = await kms.getSecret("hypercerts/platform-signing-key");
const keypair = await Secp256k1Keypair.import(privateKeyBytes);
```

**Step 2: build a `createdVia` signature.** Compute the spec-defined
CID over the record-to-be-signed, then ECDSA-sign it with the
platform's key. Uses [`@atproto/crypto`](https://www.npmjs.com/package/@atproto/crypto)
(ATProto's signing primitives — handles low-S automatically),
[`@ipld/dag-cbor`](https://www.npmjs.com/package/@ipld/dag-cbor) for
canonical encoding, and [`multiformats`](https://www.npmjs.com/package/multiformats)
for CID construction:

```typescript
import * as dagCbor from "@ipld/dag-cbor";
import { CID } from "multiformats/cid";
import { sha256 } from "multiformats/hashes/sha2";
import * as activity from "@hypercerts-org/lexicon/org/hypercerts/claim/activity";

// 1. The record we want to sign (without the signatures field).
const recordToSign = {
  $type: activity.$type,
  title: "Verified Reforestation Project",
  shortDescription: "Planted 1,000 trees in partnership with local community",
  createdAt: "2026-05-21T12:00:00.000Z",
};

// 2. The DID of the repository that will hold the record. When an
//    application writes on a user's behalf, this is the user's DID,
//    not the application's.
const repositoryDid = "did:plc:user123";

// 3. The signature entry without its signature bytes. `key` names the
//    signing key. In production it points into the application's own
//    DID document (e.g. "did:web:app.example#platform-signing"), so
//    verifiers can tell which application signed; this example uses
//    the keypair's did:key.
const signerDid = keypair.did();
if (!signerDid.startsWith("did:key:")) {
  throw new Error(`Expected did:key signer, got ${signerDid}`);
}
const signerKey = `${signerDid}#${signerDid.slice("did:key:".length)}`;
const unsignedEntry = {
  $type: "app.certified.signature.defs#createdVia" as const,
  key: signerKey,
};

// 4. Insert temporary $sig: the entry itself plus the repository DID.
//    This binds the signature to its meaning ($type), its key and the
//    repository, preventing relabeling and cross-repo replay.
const cborInput = {
  ...recordToSign,
  $sig: { ...unsignedEntry, repository: repositoryDid },
};

// 5. Encode canonically as DAG-CBOR, then build the 36-byte CIDv1
//    (dag-cbor codec 0x71 + SHA-256 multihash).
const cborBytes = dagCbor.encode(cborInput);
const hash = await sha256.digest(cborBytes);
const cid = CID.createV1(dagCbor.code, hash);
const cidBytes = cid.bytes; // 36 bytes: 0x01 0x71 0x12 0x20 + 32-byte hash

// 6. ECDSA-sign the CID bytes with the persisted keypair from Step 1.
//    Keypair.sign() applies the standard ECDSA hash-then-sign convention
//    and enforces low-S per BIP-0062.
const signatureBytes = await keypair.sign(cidBytes);

const createdViaSignature = { ...unsignedEntry, signature: signatureBytes };
```

**Step 3: build a remote attestation reference** (optional — only if
the attestation lives in another repo's proof record):

```typescript
const remoteAttestation = {
  $type: "com.atproto.repo.strongRef" as const,
  uri: "at://did:plc:verifier/app.certified.signature.proof/abc123",
  cid: "bafy...", // CID returned when the proof record was written (see Remote Attestation Proofs)
};
```

**Step 4: attach to the record.** Both shapes can coexist in the same
array; consumers verify each entry independently.

```typescript
const signedActivity = {
  ...recordToSign,
  signatures: [createdViaSignature, remoteAttestation],
};
```

**Step 5: verify.** Rebuild `$sig` from the entry as stored: the entry
without its `signature` field, plus the DID of the repository that
holds the record. Do not rebuild it from a fixed list of fields; any
field on the entry is part of what was signed. This works for any
inline signature type, including types defined by other applications:

```typescript
import { verifySignature } from "@atproto/crypto";

// verifySignature takes a did:key, which is its own public key. For
// did:web or did:plc, fetch the DID document and turn the verification
// method that `key` names into a did:key (atproto keys are Multikeys).
//
// This is an example, not a production resolver. The record's author
// chooses `key`, and so the host this fetches. A server that verifies
// records from anyone must also refuse hosts that resolve to private
// addresses, set a timeout, and cache DID documents.
async function resolveSigningKey(key: string): Promise<string> {
  const [did, fragment] = key.split("#");
  if (did.startsWith("did:key:")) return did;
  let url: string;
  if (did.startsWith("did:web:")) {
    // atproto supports only hostname-level did:web, so a path is
    // rejected. A port is encoded as %3A and passes.
    const id = did.slice("did:web:".length);
    if (id.includes(":")) throw new Error(`Unsupported did:web path: ${did}`);
    url = `https://${decodeURIComponent(id)}/.well-known/did.json`;
    // A did:web names a domain, never an IP address or localhost.
    const { hostname } = new URL(url);
    if (
      hostname === "localhost" ||
      hostname.startsWith("[") ||
      /^[\d.]+$/.test(hostname)
    ) {
      throw new Error(`did:web host is not a domain name: ${did}`);
    }
  } else if (did.startsWith("did:plc:")) {
    url = `https://plc.directory/${did}`;
  } else {
    throw new Error(`Unsupported DID method: ${did}`);
  }
  // A redirect would let the DID's host send the request elsewhere.
  const response = await fetch(url, { redirect: "error" });
  if (!response.ok) throw new Error(`Could not resolve ${did}`);
  const doc = await response.json();
  const method = doc.verificationMethod?.find(
    (m: { id: string }) => m.id === key || m.id === `#${fragment}`,
  );
  if (!method?.publicKeyMultibase) {
    throw new Error(`${key} is not in the DID document`);
  }
  return `did:key:${method.publicKeyMultibase}`;
}

// Inline entries carry key and signature; strongRef entries do not.
const storedEntry = signedActivity.signatures.find(
  (entry): entry is typeof createdViaSignature =>
    entry.$type === "app.certified.signature.defs#createdVia" &&
    "key" in entry &&
    "signature" in entry,
);
if (!storedEntry) throw new Error("Record has no #createdVia signature");
const { signatures: _stored, ...recordWithoutSignatures } = signedActivity;
const { signature: storedSignature, ...sigMetadata } = storedEntry;
const rebuiltCid = CID.createV1(
  dagCbor.code,
  await sha256.digest(
    dagCbor.encode({
      ...recordWithoutSignatures,
      $sig: { ...sigMetadata, repository: repositoryDid },
    }),
  ),
);

const verified = await verifySignature(
  await resolveSigningKey(storedEntry.key),
  rebuiltCid.bytes,
  storedSignature,
);
```

See the
[ATProtocol Attestation Specification](https://tangled.org/strings/did:plc:cbkjy5n7bk3ax2wplmtjofq2/3m3fy2xuahc22)
for the full procedure and verification rules, and the
[accompanying blog post](https://ngerakines.leaflet.pub/3m3idxul5hc2r)
for background and motivation.

### Creating a Remote Attestation Proof

The proof's `cid` is the CID of the attested record with `$sig` set to
the proof record itself without `cid`, plus the DID of the repository
that holds the attested record. Every other field of the proof is
therefore signed, so set them all before computing the CID:

```typescript
import * as signatureProof from "@hypercerts-org/lexicon/app/certified/signature/proof";

const proofWithoutCid = {
  $type: signatureProof.$type,
  note: "Verified by platform quality assurance process",
  createdAt: new Date().toISOString(),
};
const proofCid = CID.createV1(
  dagCbor.code,
  await sha256.digest(
    dagCbor.encode({
      ...recordToSign,
      $sig: { ...proofWithoutCid, repository: repositoryDid },
    }),
  ),
);

const proof = { ...proofWithoutCid, cid: proofCid.toString() };

// The strongRef to this proof must carry the proof record's own CID (the
// one returned when the attestor writes it), not proofCid, which
// identifies the attested content. A record's CID is the DAG-CBOR CIDv1
// of the record, so it can also be computed locally:
const proofRecordCid = CID.createV1(
  dagCbor.code,
  await sha256.digest(dagCbor.encode(proof)),
);
const proofReference = {
  $type: "com.atproto.repo.strongRef" as const,
  uri: "at://did:plc:verifier/app.certified.signature.proof/abc123",
  cid: proofRecordCid.toString(),
};
```

## Key Concepts

### strongRef

References between records use AT Protocol's `strongRef` type — a
`{ uri, cid }` pair where:

- `uri` is an `at://` URI pointing to the record
- `cid` is the Content Identifier (hash) of the referenced version

This ensures immutable, verifiable links between records: the `cid` records
which version was referenced. Find references by `uri`, then compare `cid`s
to detect a later edit. A response's `badgeAward.cid`, for example, is the
version of the award the subject answered; if the award's `cid` has since
changed, the issuer edited it, and the consumer decides whether the edit
needs a new response (for a membership award, ending it or changing the role
does not).

### Record Keys

Each lexicon specifies a `key` strategy:

- `"tid"` — auto-generated time-based ID (most records)
- `"literal:self"` — singleton record per user (e.g. `displayProfile`)

### Timestamps

All `createdAt` fields use ISO 8601 format with timezone
(`datetime` type in ATProto). Generate with `currentDatetimeString()` from
`@atproto/lex`, which the record types accept; a plain string from
`new Date().toISOString()` does not typecheck against them.

### $type Field

Every record written to AT Protocol must include a `$type` field
matching the collection NSID. `client.create(schema, …)` sets it from the
schema; elsewhere use the schema's `$type` (for example `activity.$type`,
with `activity` imported from
`@hypercerts-org/lexicon/org/hypercerts/claim/activity`) to avoid typos.

### Languages (`langs`)

Collection, activity, attachment, feature, profile and organization
records carry an optional `langs` array of up to three BCP-47 tags (same
shape as Bluesky posts) naming the language(s) the record's text was
written in. Set it from the text the author wrote and let the author
correct it; never from the interface language or a profile preference
alone. Store only the original language, never translations. Read it as a
hint, not a filter: never hide a record because it lacks `langs` or
because the tag looks wrong, and detect the language from the text when
the tag is missing or contradicts it. Prefer `es` to `es-MX` unless the
text differs by region.

## Further Reading

- [SCHEMAS.md](https://github.com/hypercerts-org/hypercerts-lexicon/blob/main/SCHEMAS.md) — full property-level documentation for every lexicon
- [docs/design/permission-sets.md](https://github.com/hypercerts-org/hypercerts-lexicon/blob/main/docs/design/permission-sets.md) — the permission sets and how they are consumed (OAuth + CGS API keys)
- [ATProto permission spec](https://atproto.com/specs/permission#permission-sets) — OAuth scopes and permission sets
- [CHANGELOG.md](https://github.com/hypercerts-org/hypercerts-lexicon/blob/main/CHANGELOG.md) — version history and migration guides
- [ATProto Lexicon Guide](https://atproto.com/guides/lexicon) — AT Protocol lexicon fundamentals
- [ATProto Lexicon Style Guide](https://atproto.com/guides/lexicon-style-guide) — schema design conventions
- [Hypercerts website](https://hypercerts.org) — project overview
