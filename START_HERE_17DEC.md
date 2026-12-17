# Last Minutes Deal Seller Portal — 17 December source release candidate

Full independent Seller Portal source from the existing staging bundle. This is not an Admin replacement. The revised public partner landing and seller login render without waiting for a stored browser session. The registration form stays unavailable if the backend has no approved agreement; existing sellers can still sign in. The matching backend enforces the agreement and records a typed acknowledgement, not certified e-signature.

## Stage separately
1. Use the source only in the independent Seller Portal deployment. Set BACKEND_URL to the existing isolated backend origin, without an API suffix. Run `npm ci`, `npm run build`, then deploy a preview. Existing production environment settings and secrets stay in hosting, not this ZIP.
2. On the paired backend configure the exact staging PARTNER_PORTAL_ORIGIN, the approved PARTNER_APPROVED_MOU_TEXT, staging Google OAuth and OTP, private KYC storage and scanning. Use the portal's exact approved callback ending in /lmd/api/v1/partner-onboarding/google/callback. Do not upload real ID or banking records in a smoke test.
3. Verify a dummy seller can sign in and submit a dummy property for review; an authorised Admin can review/approve it, an ordinary seller cannot approve, and the listing appears on website and the customer app. Verify test checkout and eligible Pay at Property. Review older pending applications accepted on placeholder terms before approval.
4. Update the website's NEXT_PUBLIC_PARTNER_URL to the tested portal destination only after staging acceptance. Test the customer app portal button on a signed internal build. Do not overwrite either Admin or Backend with the old integrated Seller Portal bundle.

The local build and public route/rewrite test with a mock backend passed. This project's build skips strict TypeScript checking; a separate check reported 33 existing errors outside the updated onboarding page. No live OAuth, uploads, seller authorization, payout or payment has been verified. Legacy workflows in the recovered portal must not be treated as new functionality.
