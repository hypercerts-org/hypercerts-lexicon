---
"@hypercerts-org/lexicon": minor
---

Badges: add `membership` to the `badgeType` known values, for an award whose subject, an account DID, is a member of the issuing account. The badge descriptions now document the membership convention (who may issue it, showing it only after the member accepts it, the role in `note`, `validUntil` to end it) and how to read responses: find them by the award's `uri`, count only the subject's latest, and treat a changed `cid` as an issuer edit. For a membership badge, a present `allowedIssuers` list, even an empty one, is authoritative: an empty list means no one may issue it; an omitted list means anyone may. This documents membership only; other badge types are unchanged. No schema shape changes: every existing record remains valid.
