declare module "ramda/src/differenceWith" {
  function differenceWith<T>(
    predicate: (left: T, right: T) => boolean,
    listA: readonly T[],
    listB: readonly T[],
  ): T[];
  export default differenceWith;
}
