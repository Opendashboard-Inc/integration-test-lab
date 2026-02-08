# @opendashboard-inc/integration-core

This package defines the **foundation for building integrations** in the Opendashboard ecosystem.

It includes:

- ✅ Type definitions for Actions, Triggers, Auth, and Properties
- ✅ Utilities to define actions, triggers, and auth with type-safety
- ✅ Property types like `SHORT_TEXT`, `DROPDOWN`, `SWITCH`, etc.
- ✅ Support for OAuth, API Key, Basic, and Custom auth

---

## 🧱 Key Concepts

### Actions

```ts
createAction({
  name: 'sendEmail',
  displayName: 'Send Email',
  props: {
    to: Property.ShortText({ displayName: 'Recipient', required: true }),
    message: Property.LongText({ displayName: 'Message' })
  },
  run: async ({ propsValue }) => {
    await sendEmail(propsValue.to, propsValue.message);
    return { success: true };
  }
});
```

### Triggers

```ts
createTrigger({
  name: 'dailyPing',
  displayName: 'Daily Ping',
  type: 'POLLING',
  run: async (ctx) => {
    return [{ timestamp: new Date().toISOString() }];
  }
});
```

### Authentication
- Support for:
  - None (public APIs)
  - API Key
  - Basic Auth
  - OAuth 2.0
  - Custom Auth (multi-field)

### Used by
- @opendashboard-inc/core-api — for loading and executing integrations
- Opendashboard backend and executor
- Testing CLI and UI environments

### To use this package in your project, run:

```sh
npm install @opendashboard-inc/integration-core
```

Then, import the functions you need:

```ts
import { createAction, createTrigger, Property } from '@opendashboard-inc/integration-core';
```

