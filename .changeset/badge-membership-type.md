---
"@hypercerts-org/lexicon": minor
---

Badges: add `membership` to the `badgeType` known values, for an award whose subject, an account DID, is a member of the issuing account. The badge descriptions now document the membership convention (who may issue it, the role in `note`, `validUntil` to end it) and how to read responses: find them by the award's `uri`, count only the subject's latest, and treat a changed `cid` as an issuer edit. `allowedIssuers` now says what an omitted or empty list means. No schema shape changes: every existing record remains valid.
