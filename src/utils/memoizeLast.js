// Remembers the last result of a function and returns it again while the
// arguments are the same (compared with Object.is). Unlike useMemo it survives
// leaving and reopening a page: the diary arrays keep their identity until they
// change, so a page that is opened again does not recompute everything (E140:
// "Auswertung" took 0.4-0.9 s per visit on a phone-like CPU with 600 trainings).
// `isCached(...args)` tells without computing whether the result is ready.
export default function memoizeLast(fn) {
  let lastArgs = null;
  let lastResult;
  const isCached = (...args) =>
    Boolean(lastArgs) && lastArgs.length === args.length && lastArgs.every((value, index) => Object.is(value, args[index]));
  const cached = (...args) => {
    if (isCached(...args)) return lastResult;
    lastResult = fn(...args);
    lastArgs = args;
    return lastResult;
  };
  cached.isCached = isCached;
  return cached;
}
