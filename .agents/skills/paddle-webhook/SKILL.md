---
name: paddle-webhook
description: Implement or review Paddle Billing webhook handling and subscription or credit state during authorized Phase D work.
---

1. Confirm the request is within approved Phase D scope and use Paddle sandbox for verification.
2. Check the current [Paddle signature](https://developer.paddle.com/webhooks/about/signature-verification/) and [delivery](https://developer.paddle.com/webhooks/about/how-webhooks-work/) documentation.
3. Verify signatures on the raw body, authenticate the billing-to-account binding, enforce durable event deduplication and ordering safeguards, and update billing state atomically.
4. Add regressions for invalid signatures, duplicates, retries, out-of-order delivery, and the requested lifecycle. Use synthetic events and keep raw vendor payloads, credentials, and customer data out of logs. Record reconciliation behavior.
