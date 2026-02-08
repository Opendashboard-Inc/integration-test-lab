import {Action, Property} from '@opendashboard-inc/integration-core';
import ivm from 'isolated-vm';

interface Input {
    code: string;
    inputs: { key: string; value: string }[];
}

interface Output {
    result: any;
}

export const executeJavascript: Action<Input, Output> = {
    identifier: 'executeJavascript',
    displayName: 'Execute Javascript Code',
    description: 'Execute JavaScript code on input data',
    intent: 'read',
    props: {
        inputs: Property.KeyValueArray({
            displayName: 'Inputs',
            description: 'Key-value pairs available as "input" in your code.',
            required: false,
        }),
        code: {
            type: 'CODE',
            displayName: 'Code',
            description: 'Custom JavaScript code to be executed.',
            defaultValue: `return { hello: "world", inputs };`,
            required: true,
        },
    },

    run: async ({propsValue, log}) => {
        /**
         const {code} = propsValue;

         const inputs = Object.fromEntries((propsValue.inputs || []).map(({key, value}) => [key, value]));

         const isolate = new ivm.Isolate({memoryLimit: 8});
         const context = await isolate.createContext();
         const jail = context.global;

         // Expose 'inputs' as a copy
         await jail.set('inputs', inputs, {copy: true});

         console.log("After setting inputs:", {inputs, propsValue});

         function vmLog(...args: any[]) {
         log('[Isolate]', ...args);
         console.log('[Isolate]', ...args);
         }

         // const logRef = new ivm.Reference(vmLog);

         console.log("Set logRef");
         // await jail.set('log', logRef);

         // We will create a basic `log` function for the new isolate to use.
         // jail.setSync('log', function (...args: any[]) {
         //     vmLog(...args);
         // });

         const logRef = new ivm.Reference((...args: any[]) => {
         vmLog(...args);
         })
         jail.setSync('log', logRef);
         // jail.setSync('log', logRef);

         console.log("After setting log");
         // await jail.set('console', {
         //     log: new ivm.Reference((...args: any[]) => logRef.apply(undefined, args, {arguments: {copy: true}}))
         // });
         // console.log("After setting log and console.log");

         // Expose a safe fetch (pass a reference that calls Node's fetch)
         const safeFetch = new ivm.Reference(async (url: string, options: RequestInit = {}) => {
         log(`[UserFetch] url=${url} options=${JSON.stringify(options)}`);
         console.log(`[UserFetch] url=${url} options=${JSON.stringify(options)}`);

         const res = await fetch(url, options);

         // To keep things simple: only allow .text() response, or add .json() support as needed
         let contentType = res.headers.get('content-type') || '';
         let data;
         if (contentType.includes('application/json')) {
         data = await res.json();
         } else {
         data = await res.text();
         }
         return data;
         });
         jail.setSync('fetch', safeFetch);

         console.log("After setting fetch");

         // // Wrap code as Zapier style
         // const wrappedCode = `
         //   (async () => {
         //     const console = { log: (...args) => log(...args) };
         //     return await (async function(inputs, fetch) {
         //       ${code}
         //     })(inputs, fetch);
         //   })()
         // `;
         const wrappedCode = `
         (async () => {
         const console = { log: (...args) => log(...args) };
         //console.log('Executing user code with inputs:', inputs);
         async function main(inputs, fetch) {
         ${code}
         }
         return await main(inputs, fetch);
         })()
         `;



         jail.setSync('global', jail.derefInto());
         jail.setSync('_log', new ivm.Reference((...args: any[]) => {
         vmLog(...args);
         // console.log('[Log]: ', ...args);
         }));
         jail.setSync('_storageStore', new ivm.Reference(async (key: string, value: string, resolve: ivm.Reference<any>) => {
         console.log('Setting key & value pair ->', key, value);

         setTimeout(() => {
         resolve.applyIgnored(undefined, [
         new ivm.ExternalCopy('I came from storageStore').copyInto(),
         ]);
         }, 1000);
         }));

         jail.setSync('_ivm', ivm);

         const bootstrap = await isolate.compileScript(`new function() {
         let ivm = _ivm;
         delete _ivm;

         let log = _log;
         delete _log;

         let storageStore = _storageStore;
         delete _storageStore;

         global.log = (...args) => {
         log.applyIgnored(undefined, args.map(arg => new ivm.ExternalCopy(arg).copyInto()));
         }

         global.storageStore = (key, value) => {
         return new Promise((resolve) => {
         storageStore.applyIgnored(
         undefined,
         [new ivm.ExternalCopy(key).copyInto(), new ivm.ExternalCopy(value).copyInto(), new ivm.Reference(resolve)]
         );
         });
         }

         return new ivm.Reference(function forwardMainPromise(mainFunc, resolve) {
         const derefMainFunc = mainFunc.deref();

         derefMainFunc().then((value) => {
         resolve.applyIgnored(undefined, [
         new ivm.ExternalCopy(value).copyInto(),
         ]);
         });
         });
         }`);

         const bootstrapScriptResult: ivm.Reference<any> = await bootstrap.run(context);

         const script = await isolate.compileScript(wrappedCode);
         await script.run(context, {timeout: 5000});

         const mainFunc = await jail.get('main');

         const executionPromise = new Promise(async (resolve) => {
         await bootstrapScriptResult.apply(undefined, [
         mainFunc,
         new ivm.Reference(resolve),
         ]);
         });

         const result = await executionPromise;

         // const awaited = await result.copy();

         // const result = await executionPromise;

         console.log('Done -> ', result);

         return {result: result};
         */
        const result = await runUserCode(propsValue.code, Object.fromEntries((propsValue.inputs || []).map(({key, value}) => [key, value])), log);
        // console.log(await runCode())
        console.log('Done -> ', result);

        return {result: result};
    },
};


async function runCode() {
    const isolate = new ivm.Isolate()

    async function myAsyncFunction() {
        return new Promise((resolve) => {
            setTimeout(() => resolve('Hello from async function in isolate!'), 10);
        });
    }

    const context = await isolate.createContext();
    const jail = context.global;
    await jail.set('myAsyncFunction', new ivm.Reference(myAsyncFunction));

    const fn = await context.eval(`
        (async function untrusted() { 
            let str = await myAsyncFunction.applySyncPromise();
            return str;
        })
    `, {reference: true})
    const value = await fn.apply(undefined, [], {result: {promise: true}})

    console.log(value) // 'Hello from async function in isolate!'
    return value;
}

async function runUserCode(code: string, inputs: Record<string, any>, log: (...args: any[]) => void) {
    const isolate = new ivm.Isolate({memoryLimit: 8})

    // async function myAsyncFunction() {
    //     return new Promise((resolve) => {
    //         setTimeout(() => resolve('Hello from async function in isolate!'), 10);
    //     });
    // }
    const context = await isolate.createContext();
    const jail = context.global;

    await jail.set('_inputs', JSON.parse(JSON.stringify(inputs)), {copy: true});
    console.log("After setting inputs:", {inputs});

    function vmLog(...args: any[]) {
        log('[Isolate]', ...args);
        console.log('[Isolate]', ...args);
    }

    await jail.set('_log', new ivm.Reference(vmLog));

    // Expose a safe fetch (pass a reference that calls Node's fetch)
    const safeFetch = new ivm.Reference(async (url: string, options: RequestInit = {}) => {
        log(`[UserFetch] url=${url} options=${JSON.stringify(options)}`);
        // console.log(`[UserFetch] url=${url} options=${JSON.stringify(options)}`);

        const res = await fetch(url, options);

        // To keep things simple: only allow .text() response, or add .json() support as needed
        let contentType = res.headers.get('content-type') || '';
        let responseText;
        if (contentType.includes('application/json')) {
            // This is the fix: force to plain object
            responseText = 'json:' + JSON.stringify(await res.json());
        } else {
            responseText = 'text:' + await res.text();
        }
        log(`[UserFetch] url=${url} options=${JSON.stringify(options)} response=${responseText}`);
        return responseText;
    });
    jail.setSync('_fetch', safeFetch);

    // const wrappedCode = `
    //      (async () => {
    //      const console = { log: (...args) => log(...args) };
    //      //console.log('Executing user code with inputs:', inputs);
    //      async function main(inputs, fetch) {
    //      ${code}
    //      }
    //      return await main(inputs, fetch);
    //      })()
    //      `;

    // let resolveFromSandbox: any;
    // const resultPromise = new Promise(resolve => { resolveFromSandbox = resolve; });

    // await jail.set('_return', new ivm.Reference((result: any) => {
    //     // Sanitize here before resolving, if needed
    //     try {
    //         resolveFromSandbox(JSON.parse(JSON.stringify(result)));
    //     } catch (e: any) {
    //         resolveFromSandbox({error: "Serialization error", details: e.message});
    //     }
    // }));

    const fn = await context.eval(`
        (async function untrusted() { 
            let log = (...args) => {
                _log.applySync(undefined, [...args]);
            }
            let fetch = async (...args) => {
                let raw = await _fetch.applySyncPromise(undefined, [...args]);
                if (raw.startsWith('json:')) {
                    return JSON.parse(raw.slice(5));
                } else if (raw.startsWith('text:')) {
                    return raw.slice(5);
                }
                return '';
            }
            let console = { log };
            let inputs = JSON.parse(JSON.stringify(_inputs)); // Copy inputs to avoid direct reference
            
            async function main() {
                ${code}
            }
            let result = await main();
            let toReturn = '';
            
            if (typeof result === "object" && result !== null) {
              toResult = "__vm_json__:" + JSON.stringify(result);
            } else {
               toResult = "__vm_text__:" + String(toReturn||'');
            }
            log('User code executed with result:', toReturn);
            
            // _return.applySync(undefined, [toReturn]);
            return toReturn;
        })
    `, {reference: true})

    const rawValue = await fn.apply(undefined, [], {result: {promise: true}});
    // // If it's a Reference, copy out the real value:
    const refValue = rawValue instanceof ivm.Reference ? await rawValue.copy() : rawValue || undefined;

    // await fn.apply(undefined, [], {result: {promise: true}});
    // const value = resolveFromSandbox ? await resultPromise : undefined;
    let value = rawValue || refValue || '';
    if (typeof value === 'string') {
        if (value.startsWith('__vm_json__:')) {
            try {
                value = JSON.parse(value.slice('__vm_json__:'.length));
            } catch (e) {
                // fallback: keep as string
            }
        } else if (value.startsWith('__vm_text__:')) {
            value = value.slice('__vm_text__:'.length);
        }
    }

    console.log('Done -> ', {value, rawValue, refValue});
    return value;
}