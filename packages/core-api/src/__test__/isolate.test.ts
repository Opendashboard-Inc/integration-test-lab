import {Isolate, Reference} from "isolated-vm";

(async function () {
    const isolate = new Isolate()

    async function myAsyncFunction() {
        return new Promise((resolve) => {
            setTimeout(() => resolve('Hello from async function in isolate!'), 10);
        });
    }

    async function log(log: string) {
        return new Promise((resolve) => {
            console.log("Log: ", log)
            setTimeout(() => resolve(''), 10);
        });
    }

    function logNoAsync(log: string) {
        console.log("Log No Async: ", log)
    }

    const context = await isolate.createContext();
    const jail = context.global;
    await jail.set('myAsyncFunction', new Reference(myAsyncFunction));
    await jail.set('log', new Reference(log));
    await jail.set('logNoAsync', new Reference(logNoAsync));

    // This one works
    // const fn = await context.eval(`
    //     (async function untrusted() {
    //         let str = await myAsyncFunction.applySyncPromise();
    //         await log.applySyncPromise(null, [str]);
    //         logNoAsync.apply(null, [str]);
    //
    //         const logNoAsyncRef = logNoAsync;
    //         logNoAsyncRef.apply(null, ['Log No Async Ref: ' + str]);
    //         return str;
    //     })
    // `, {reference: true})
    // const value = await fn.apply(undefined, [], {result: {promise: true}})
    //
    // console.log(value) // 'Hello from async function in isolate!'
    // console.log('Done') ---------------

    const contextObj = {
        a: new Reference(0),
        b: new Reference(1),
        c: new Reference(2),
        d: new Reference((hello: string) => logNoAsync(hello))
    }
    await jail.set('a', 1);
    await jail.set('b', 2);
    await jail.set('c', 3);
    await jail.set('d', JSON.stringify([1, 2, 3]));
    await jail.set('fn', new Reference(async (a: any, b: any, c: any, d: any) => {
        logNoAsync(a)
        logNoAsync(b)
        logNoAsync(c)
        logNoAsync(JSON.parse(d))
        logNoAsync(a + b + c)

        return await JSON.stringify(JSON.parse(d))
    }));
    // await jail.set('contextObj', new Reference(contextObj));
    const fn = await context.evalClosure(`
        return (async function untrusted() { 
            let str = await myAsyncFunction.applySyncPromise();
            await log.applySyncPromise(null, [str]);
            logNoAsync.apply(null, [str]);
            
            const res = fn.applySyncPromise(null, [a,b,c,d]);
            // logNoAsync.apply(null, [contextObj]);
            
            const logNoAsyncRef = logNoAsync;
            logNoAsyncRef.apply(null, ['Log No Async Ref: ' + str]);
            return res;
        })()
    `, [], {arguments: {reference: true}, result: {promise: true}})

    console.log('Done', fn)
    // const value = await fn.apply(undefined, [], {result: {promise: true}})

    // console.log(value) // 'Hello from async function in isolate!'
})()