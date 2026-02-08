// import ivm from "isolated-vm";

// import { NodeVM, VMScript } from 'vm2';

interface RunInSandboxParams {
    func: () => Promise<any>;
    timeout?: number;
}

// // import ivm from "isolated-vm";
// export async function runInSandbox<TOutput>({func, timeout = 1000}: RunInSandboxParams): Promise<TOutput> {
//     const isolate = new ivm.Isolate({memoryLimit: 128});
//     const contextIsolate = await isolate.createContext();
//     const jail = contextIsolate.global;
//
//     await jail.set('global', jail.derefInto());
//
//     const funcString = func.toString();
//     const script = await isolate.compileScript(`
//         const func = ${funcString};
//         func();
//     `);
//
//     const result = await script.run(contextIsolate, {timeout});
//     return result.copy();
// }

// export async function runInSandbox<TOutput>({ func, timeout = 1000 }: RunInSandboxParams): Promise<TOutput> {
//     const vm = new NodeVM({
//         timeout,
//         sandbox: {},
//         require: {
//             external: true,
//         },
//     });
//
//     const funcString = func.toString();
//     const script = new VMScript(`
//         const func = ${funcString};
//         func();
//     `);
//
//     const result = await vm.run(script);
//     return result;
// }

// interface RunInSandboxParams2 {
//     func: (...args: any[]) => Promise<any>;
//     params?: any[];
//     timeout?: number;
// }
//
// export async function runInSandbox2<TOutput>({func, params = [], timeout = 1000}: RunInSandboxParams2): Promise<TOutput> {
//     const isolate = new ivm.Isolate({memoryLimit: 128});
//     const contextIsolate = await isolate.createContext();
//     const jail = contextIsolate.global;
//
//     await jail.set('global', jail.derefInto());
//
//     // Transfer the callback function to the isolate
//     await jail.set('callback', new ivm.Reference(func));
//
//     // Create the script to be run inside the isolate
//     const script = await isolate.compileScript(`
//         // Call the callback function with the provided parameters
//         const result = global.callback.applySync(null, ${JSON.stringify(params)});
//         result;
//     `);
//
//     // Run the script and get the result
//     const result = await script.run(contextIsolate, {timeout});
//     return result.copy();
// }