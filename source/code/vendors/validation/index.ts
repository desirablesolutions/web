/**
 * LIGHTWEIGHT TYPESCRIPT RUNTIME VALIDATION LIBRARY
 * ------------------------------------------------
 * Small, zero-dependency schema validation and type inference utility.
 * Exportable and vendor-isolated.
 */

export type SafeParseResult<T> =
  | { success: true; data: T }
  | { success: false; error: Error };

export interface Schema<T> {
  readonly _output: T;
  parse(input: unknown): T;
  safeParse(input: unknown): SafeParseResult<T>;
  optional(): Schema<T | undefined>;
  nullable(): Schema<T | null>;
}

export type Infer<S extends Schema<any>> = S['_output'];

abstract class BaseSchema<T> implements Schema<T> {
  readonly _output!: T;

  abstract parse(input: unknown): T;

  safeParse(input: unknown): SafeParseResult<T> {
    try {
      return { success: true, data: this.parse(input) };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  optional(): Schema<T | undefined> {
    return new OptionalSchema(this);
  }

  nullable(): Schema<T | null> {
    return new NullableSchema(this);
  }
}

class StringSchema extends BaseSchema<string> {
  parse(input: unknown): string {
    if (typeof input !== 'string') {
      throw new TypeError(`Expected string, got ${typeof input} (${JSON.stringify(input)})`);
    }
    return input;
  }
}

class NumberSchema extends BaseSchema<number> {
  parse(input: unknown): number {
    if (typeof input !== 'number' || Number.isNaN(input)) {
      throw new TypeError(`Expected number, got ${typeof input} (${JSON.stringify(input)})`);
    }
    return input;
  }
}

class BooleanSchema extends BaseSchema<boolean> {
  parse(input: unknown): boolean {
    if (typeof input !== 'boolean') {
      throw new TypeError(`Expected boolean, got ${typeof input} (${JSON.stringify(input)})`);
    }
    return input;
  }
}

class AnySchema extends BaseSchema<any> {
  parse(input: unknown): any {
    return input;
  }
}

class LiteralSchema<T extends string | number | boolean> extends BaseSchema<T> {
  constructor(private readonly literalValue: T) {
    super();
  }

  parse(input: unknown): T {
    if (input !== this.literalValue) {
      throw new TypeError(`Expected literal ${JSON.stringify(this.literalValue)}, got ${JSON.stringify(input)}`);
    }
    return input as T;
  }
}

class ArraySchema<T> extends BaseSchema<T[]> {
  constructor(private readonly itemSchema: Schema<T>) {
    super();
  }

  parse(input: unknown): T[] {
    if (!Array.isArray(input)) {
      throw new TypeError(`Expected array, got ${typeof input}`);
    }
    return input.map((item, index) => {
      try {
        return this.itemSchema.parse(item);
      } catch (err) {
        throw new Error(`[Array idx ${index}] ${(err as Error).message}`);
      }
    });
  }
}

type Shape = Record<string, Schema<any>>;

class ObjectSchema<S extends Shape> extends BaseSchema<{ [K in keyof S]: Infer<S[K]> }> {
  constructor(private readonly shape: S) {
    super();
  }

  parse(input: unknown): { [K in keyof S]: Infer<S[K]> } {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      throw new TypeError(`Expected object, got ${input === null ? 'null' : typeof input}`);
    }

    const obj = input as Record<string, unknown>;
    const result: any = { ...obj };

    for (const key of Object.keys(this.shape)) {
      const fieldSchema = this.shape[key]!;
      try {
        result[key] = fieldSchema.parse(obj[key]);
      } catch (err) {
        throw new Error(`[Field "${key}"] ${(err as Error).message}`);
      }
    }

    return result;
  }

  extend<E extends Shape>(extension: E): ObjectSchema<S & E> {
    return new ObjectSchema({ ...this.shape, ...extension });
  }
}

class RecordSchema<V> extends BaseSchema<Record<string, V>> {
  constructor(private readonly valueSchema: Schema<V>) {
    super();
  }

  parse(input: unknown): Record<string, V> {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
      throw new TypeError(`Expected record object, got ${input === null ? 'null' : typeof input}`);
    }

    const obj = input as Record<string, unknown>;
    const result: Record<string, V> = {};

    for (const [k, v] of Object.entries(obj)) {
      result[k] = this.valueSchema.parse(v);
    }

    return result;
  }
}

class UnionSchema<T> extends BaseSchema<T> {
  constructor(private readonly schemas: Schema<T>[]) {
    super();
  }

  parse(input: unknown): T {
    for (const schema of this.schemas) {
      const res = schema.safeParse(input);
      if (res.success) return res.data;
    }
    throw new TypeError(`Input failed all union branches: ${JSON.stringify(input)}`);
  }
}

class OptionalSchema<T> extends BaseSchema<T | undefined> {
  constructor(private readonly inner: Schema<T>) {
    super();
  }

  parse(input: unknown): T | undefined {
    if (input === undefined) return undefined;
    return this.inner.parse(input);
  }
}

class NullableSchema<T> extends BaseSchema<T | null> {
  constructor(private readonly inner: Schema<T>) {
    super();
  }

  parse(input: unknown): T | null {
    if (input === null || input === undefined) return null;
    return this.inner.parse(input);
  }
}

export const z = {
  string: () => new StringSchema(),
  number: () => new NumberSchema(),
  boolean: () => new BooleanSchema(),
  any: () => new AnySchema(),
  literal: <T extends string | number | boolean>(val: T) => new LiteralSchema(val),
  array: <T>(item: Schema<T>) => new ArraySchema(item),
  object: <S extends Shape>(shape: S) => new ObjectSchema(shape),
  record: <V>(val: Schema<V>) => new RecordSchema(val),
  union: <T>(...schemas: Schema<T>[]) => new UnionSchema(schemas),
  optional: <T>(schema: Schema<T>) => new OptionalSchema(schema),
  nullable: <T>(schema: Schema<T>) => new NullableSchema(schema),
};

export default z;
