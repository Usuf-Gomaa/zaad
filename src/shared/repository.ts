import { saves } from "../db";
import { writesFrozen } from "../pwa/write-barrier";
export interface Repository<T, Key = string> {
  get(key: Key): Promise<T | undefined>;
  list(): Promise<T[]>;
  put(value: T): Promise<unknown>;
}
// Call once at a mutation entry point. Do not enqueue again inside work.
export function queuedMutation<T>(work: () => Promise<T>): Promise<T> {
  return saves.enqueue(async () => {
    if (writesFrozen()) throw Error("update.locked");
    return work();
  }) as Promise<T>;
}
