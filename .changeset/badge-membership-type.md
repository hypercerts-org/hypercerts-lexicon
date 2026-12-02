---
"@hypercerts-org/lexicon": minor
---

Badge definition: add `membership` to the `badgeType` known values, for a badge whose subject is a listed member of the issuing account. The descriptions document the convention: the account publishes the definition and its awards itself and lists its own DID in `allowedIssuers`; an award's `note` may carry the member's role as display text only, not permissions; `validUntil` ends the membership. `allowedIssuers` now says that the lexicon only declares the list, so consumers should ignore awards from accounts not on it. No schema shape changes: every existing record remains valid.
