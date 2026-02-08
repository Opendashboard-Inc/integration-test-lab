pnpm --filter @opendashboard-inc/testing-api run check-env

[//]: # (-from Root)
pnpm --filter testing-api run check-env -- ../../integration

[//]: # (pnpm --filter @opendashboard-inc/testing-api run check-env -- ./integration )

pnpm --filter testing-api run check-env -- --help


# Testing the API specifically webhook trigger
curl -X POST http://localhost:3001/webhooks/webhook-test/onWebhookReceived \
-H "Content-Type: application/json" \
-d '{
"message": "Hello from webhook!",
"timestamp": "2025-04-02T10:00:00Z"
}'
