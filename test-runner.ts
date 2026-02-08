import { runAction, runTrigger } from '@opendashboard-inc/integration-core';

const integrationPath = './integration/weatherapi/index.ts'; // relative to root

const main = async () => {
    const integrationModule = await import(integrationPath);
    const integration = integrationModule.default;

    console.log(`🔍 Testing integration: ${integration.name}\n`);

    // === TEST ACTION ===
    const action = integration.actions?.getCurrentWeather;
    if (!action) {
        console.error('❌ Action not found');
        return;
    }

    const actionInput = {
        city: 'Lagos',
    };

    const result = await runAction(action, {
        propsValue: actionInput,
    });

    console.log('✅ Action Result:', result);

    // === TEST TRIGGER ===
    const trigger = integration.triggers?.dailyWeather;
    if (trigger) {
        const triggerResult = await runTrigger(trigger, {
            propsValue: { city: 'London' },
            store: {
                get: async () => undefined,
                set: async () => {},
            },
        });

        console.log('\n✅ Trigger Test Result:', triggerResult);
    }
};

main().catch((err) => {
    console.error('❌ Error running test:', err);
});
