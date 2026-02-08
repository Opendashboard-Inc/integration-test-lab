# @opendashboard-inc/integration-core-api

This package provides the **runtime logic** for executing Opendashboard integrations.

It’s designed to work across:

- ✅ The testing UI (`testing-api`)
- ✅ Opendashboard backend and workflow executor
- ✅ CLI testing environments

---

## 🔧 Responsibilities

- Load integrations dynamically via a path or registry
- Run actions and triggers
- Handle dropdowns and property evaluation
- Standardize test mode behavior (e.g., fallback to sample data)
- Allow custom integration path resolution

---

## 🧩 Features

- ⚙️ Load integration definitions dynamically (e.g. from file system or NPM)
- 🔄 Execute actions and triggers with unified context
- 🧪 Smart defaults for test mode
- 🎯 Zero dependency on any web framework (no ExpressJS)

---

## 🧱 Usage

```ts
import { createCoreApi } from '@opendashboard-inc/core-api';

const core = createCoreApi({
  getIntegrationEntryPath: async ({ path }) =>
    resolve(`../../integration/${path}/index.js`),
});

const integration = await core.getIntegrationDefinition({ path: 'weatherapi' });

await core.runAction({
  params: { path: 'weatherapi' },
  actionName: 'getCurrentWeather',
  context: { propsValue: { city: 'Lagos' } }
});
```

## 🧠 Core API Methods

| Method                          | Description                                      |
|---------------------------------|--------------------------------------------------|
| `getIntegrationDefinition(params)` | Loads and returns the integration definition     |
| `runAction({ params, actionName, context })` | Executes an action using the provided context |
| `runTrigger({ params, triggerName, context, mode })` | Executes a trigger in run or test mode |
| `getActionDefinition({ params, actionName })` | Returns metadata for a single action          |
| `getTriggerDefinition({ params, triggerName })` | Returns metadata for a single trigger         |
| `getDropdownOptions(...)`       | Evaluates dynamic dropdowns with input context   |


## 🛠️ Installation

```sh
npm install @opendashboard-inc/core-api
```

## 🔌 Extensibility
core-api is designed to be:

Plug-and-play with Express or NextJS

Easily mockable for test environments

Adaptable for remote (e.g. NPM/CDN) or local integrations

🔐 Related
@opendashboard-inc/integration-core — defines the base integration types and structure

@opendashboard-inc/integration-testing-api — development tool for testing integrations before publishing
