import z from "zod";

export function assertNever(value: never): never {
  throw new Error(`Assert Never failed! Value passed: ${value}`);
}

const strictString = z.string().nonempty().nonoptional();

const strictBool = z.boolean().nonoptional();

export function ensureString(value: unknown): string {
  return strictString.parse(value);
}

export function ensureBool(value: unknown): boolean {
  return strictBool.parse(value);
}
