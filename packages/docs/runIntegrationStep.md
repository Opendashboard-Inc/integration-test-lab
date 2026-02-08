# 🧪 Running Actions and Triggers in Opendashboard Integrations

Opendashboard provides a unified mechanism to execute both **actions** and **triggers** through a single utility function: `runIntegrationStep`.

This function ensures consistent behavior across different step types (action or trigger), supports both normal execution and test mode, and includes built-in fallbacks for better developer experience.

---

## 🧱 What is a Step?

A **step** refers to either an:

- **Action**: a task to be executed (e.g., “Send email”, “Create record”)
- **Trigger**: an event to listen for (e.g., “New form submission”, “Daily poll”)

---

## ⚙️ How Step Execution Works

The `runIntegrationStep` function takes in:

- A `step` (an action or trigger definition)
- A shared `context` object (containing inputs, authentication, and state store)
- A `type` indicating whether it’s an action or trigger
- An optional `mode` (`'run'` or `'test'`)

---

## 🔄 Default Execution Behavior

| Step Type | Mode  | Behavior                                                                 |
|-----------|-------|--------------------------------------------------------------------------|
| **Trigger** | `run`  | → Calls `trigger.run(context)`                                           |
|             | `test` | → Calls `trigger.test(context)` if defined<br>→ Else returns `sampleData` (as an array)<br>→ Else calls `run(context)` |
| **Action**  | `run`  | → Calls `action.run(context)`                                            |
|             | `test` | → Calls `action.test(context)` if defined<br>→ Else returns `sampleData` if defined<br>→ Else returns `undefined` |

---

## 💡 Why This Matters

This unified behavior helps:

- Developers write integrations faster without implementing boilerplate `test()` methods for every step
- The system fall back to safe values when needed (like sample data)
- UI testers and CLI tools simulate step behavior without executing external API calls

---

## 📦 Example Use

```ts
await runIntegrationStep({
  step: integration.actions['sendSlackMessage'],
  context: {
    propsValue: { message: 'Hello world' },
    auth: { token: 'xxx' },
    store: { global, workflow, instance }
  },
  type: 'action',
  mode: 'test'
});
```