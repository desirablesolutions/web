/**
 * CLOJURE EXTENSIBLE DATA NOTATION (EDN) PARSER & SERIALIZER
 * -----------------------------------------------------------
 * Zero-dependency, lightweight, pure TypeScript EDN implementation.
 * Supports maps, vectors, lists, sets, keywords, tags, strings, numbers, booleans, and nil.
 */

/**
 * A tagged EDN literal preserved for the module loader's special forms
 * (`#ref`, `#enum`, `#sym`, ...). Plain data consumers should never see
 * one of these — the loader resolves them during module compilation.
 */
export class TaggedForm {
  constructor(
    public readonly tag: string,
    public readonly value: unknown,
  ) {}
}

/** Converts kebab-case keyword strings (e.g. "core-features") to camelCase ("coreFeatures") */
export function kebabToCamel(str: string): string {
  return str.replace(/-([a-z0-9])/g, (_, ch) => ch.toUpperCase());
}

/** Converts camelCase property names to kebab-case keyword strings */
export function camelToKebab(str: string): string {
  return str.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
}

class EdnReader {
  private index = 0;

  constructor(private readonly src: string) {}

  private get eof(): boolean {
    return this.index >= this.src.length;
  }

  private peek(): string {
    return this.src[this.index] ?? '';
  }

  private next(): string {
    return this.src[this.index++] ?? '';
  }

  private skipWhitespaceAndComments(): void {
    while (!this.eof) {
      const ch = this.peek();
      // Spaces, tabs, newlines, and commas are all whitespace in EDN
      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === ',') {
        this.next();
      } else if (ch === ';') {
        // Line comment
        while (!this.eof && this.peek() !== '\n') {
          this.next();
        }
      } else {
        break;
      }
    }
  }

  public read(): unknown {
    this.skipWhitespaceAndComments();
    if (this.eof) return undefined;

    const ch = this.peek();

    if (ch === '"') {
      return this.readString();
    } else if (ch === ':') {
      return this.readKeyword();
    } else if (ch === '[') {
      return this.readVector();
    } else if (ch === '(') {
      return this.readList();
    } else if (ch === '{') {
      return this.readMap();
    } else if (ch === '#') {
      return this.readHash();
    } else if (ch === '\\') {
      return this.readChar();
    } else if (ch === '-' || ch === '+' || (ch >= '0' && ch <= '9')) {
      return this.readNumberOrSymbol();
    } else {
      return this.readSymbolOrLiteral();
    }
  }

  private readString(): string {
    this.next(); // Consume opening quote '"'
    let out = '';
    while (!this.eof) {
      const ch = this.next();
      if (ch === '"') return out;
      if (ch === '\\') {
        if (this.eof) break;
        const esc = this.next();
        switch (esc) {
          case 'n': out += '\n'; break;
          case 'r': out += '\r'; break;
          case 't': out += '\t'; break;
          case 'b': out += '\b'; break;
          case 'f': out += '\f'; break;
          case '"': out += '"'; break;
          case '\\': out += '\\'; break;
          case 'u': {
            const hex = this.src.slice(this.index, this.index + 4);
            this.index += 4;
            out += String.fromCharCode(parseInt(hex, 16));
            break;
          }
          default: out += esc; break;
        }
      } else {
        out += ch;
      }
    }
    return out;
  }

  private readKeyword(): string {
    this.next(); // Consume ':'
    let kw = '';
    while (!this.eof) {
      const ch = this.peek();
      if (ch <= ' ' || ch === ',' || ch === ')' || ch === ']' || ch === '}' || ch === ';' || ch === '"') {
        break;
      }
      kw += this.next();
    }
    return kw;
  }

  private readVector(): unknown[] {
    this.next(); // Consume '['
    const arr: unknown[] = [];
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.eof) throw new Error('Unterminated EDN vector "["');
      if (this.peek() === ']') {
        this.next();
        break;
      }
      arr.push(this.read());
    }
    return arr;
  }

  private readList(): unknown[] {
    this.next(); // Consume '('
    const arr: unknown[] = [];
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.eof) throw new Error('Unterminated EDN list "("');
      if (this.peek() === ')') {
        this.next();
        break;
      }
      arr.push(this.read());
    }
    return arr;
  }

  private readMap(): Record<string, unknown> {
    this.next(); // Consume '{'
    const map: Record<string, unknown> = {};
    while (true) {
      this.skipWhitespaceAndComments();
      if (this.eof) throw new Error('Unterminated EDN map "{"');
      if (this.peek() === '}') {
        this.next();
        break;
      }
      const rawKey = this.read();
      if (rawKey === undefined) break;

      this.skipWhitespaceAndComments();
      if (this.eof || this.peek() === '}') {
        throw new Error(`Odd number of elements in EDN map for key ${String(rawKey)}`);
      }
      const val = this.read();

      const keyStr = String(rawKey);
      const camelKey = kebabToCamel(keyStr);

      map[camelKey] = val;
      if (camelKey !== keyStr) {
        // Also allow access via original kebab key
        map[keyStr] = val;
      }
    }
    return map;
  }

  private readHash(): unknown {
    this.next(); // Consume '#'
    if (this.peek() === '{') {
      // Set #{ ... }
      this.next();
      const setArr: unknown[] = [];
      while (true) {
        this.skipWhitespaceAndComments();
        if (this.eof) throw new Error('Unterminated EDN set "#{"');
        if (this.peek() === '}') {
          this.next();
          break;
        }
        setArr.push(this.read());
      }
      return setArr;
    }

    // Tagged literal: #tag value
    let tag = '';
    while (!this.eof && this.peek() > ' ' && this.peek() !== '{' && this.peek() !== '[' && this.peek() !== '(') {
      tag += this.next();
    }
    const val = this.read();
    if (tag === 'inst' && typeof val === 'string') {
      return new Date(val);
    }
    if (tag === 'uuid' && typeof val === 'string') {
      return val;
    }
    // Unknown tags are preserved as special forms for the module loader
    // (e.g. #ref module:key:path, #enum active) instead of being discarded.
    return new TaggedForm(tag, val);
  }

  private readChar(): string {
    this.next(); // Consume '\'
    let chName = '';
    while (!this.eof && this.peek() > ' ' && this.peek() !== ',' && this.peek() !== ')' && this.peek() !== ']' && this.peek() !== '}') {
      chName += this.next();
    }
    if (chName === 'newline') return '\n';
    if (chName === 'space') return ' ';
    if (chName === 'tab') return '\t';
    if (chName === 'return') return '\r';
    return chName.length === 1 ? chName : chName;
  }

  private readNumberOrSymbol(): unknown {
    let raw = '';
    while (!this.eof) {
      const ch = this.peek();
      if (ch <= ' ' || ch === ',' || ch === ')' || ch === ']' || ch === '}' || ch === ';' || ch === '"') {
        break;
      }
      raw += this.next();
    }

    if (/^[+-]?(\d+(\.\d*)?([eE][+-]?\d+)?|\.\d+([eE][+-]?\d+)?)$/.test(raw)) {
      return Number(raw);
    }

    if (raw === 'true') return true;
    if (raw === 'false') return false;
    if (raw === 'nil') return null;

    return raw;
  }

  private readSymbolOrLiteral(): unknown {
    let sym = '';
    while (!this.eof) {
      const ch = this.peek();
      if (ch <= ' ' || ch === ',' || ch === ')' || ch === ']' || ch === '}' || ch === ';' || ch === '"') {
        break;
      }
      sym += this.next();
    }

    if (sym === 'true') return true;
    if (sym === 'false') return false;
    if (sym === 'nil') return null;

    return sym;
  }
}

/**
 * Parse an EDN string into JavaScript values.
 */
export function parseEdn<T = unknown>(src: string): T {
  const reader = new EdnReader(src);
  const result = reader.read();
  return result as T;
}

/**
 * Serialize a JavaScript value into formatted EDN string.
 */
export function stringifyEdn(value: unknown, indent = 0): string {
  const space = '  '.repeat(indent);
  const nextSpace = '  '.repeat(indent + 1);

  if (value === null || value === undefined) {
    return 'nil';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : 'nil';
  }
  if (typeof value === 'string') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    // If simple array of primitives
    const allPrimitives = value.every((v) => typeof v !== 'object' || v === null);
    if (allPrimitives && value.length <= 6) {
      return `[${value.map((v) => stringifyEdn(v)).join(' ')}]`;
    }
    const items = value.map((v) => `${nextSpace}${stringifyEdn(v, indent + 1)}`).join('\n');
    return `[\n${items}\n${space}]`;
  }
  if (typeof value === 'object') {
    if (value instanceof TaggedForm) {
      return `#${value.tag} ${stringifyEdn(value.value, indent)}`;
    }
    if (value instanceof Date) {
      return `#inst "${value.toISOString()}"`;
    }
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([k]) => !k.includes('-') || !Object.prototype.hasOwnProperty.call(value, kebabToCamel(k))
    );
    if (entries.length === 0) return '{}';

    const pairs = entries
      .map(([k, v]) => {
        const kw = `:${camelToKebab(k)}`;
        const valStr = stringifyEdn(v, indent + 1);
        return `${nextSpace}${kw} ${valStr}`;
      })
      .join('\n');

    return `{\n${pairs}\n${space}}`;
  }

  return String(value);
}
