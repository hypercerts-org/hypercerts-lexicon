---
"@hypercerts-org/lexicon": minor
---

Badges: add `membership` to the `badgeType` known values. A membership award states that its subject, an account DID, is a member of the issuing account. The account publishes the definition and its awards itself and lists its own DID in `allowedIssuers`; the award's `note` can carry the member's role, and `validUntil` ends the membership. Apps show a membership only once the member has accepted the award with an `app.certified.badge.response`. No schema shape changes: every existing record remains valid.
