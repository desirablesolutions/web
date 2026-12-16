import { describe, expect, test } from 'bun:test';
import {
  createActionRegistry,
  createConfSurface,
  createLoaderAdapter,
  createMemoryAdapter,
  isActionRef,
  normalizeToIR,
  parseActionRef,
  resolveItems,
  resolveMetrics,
} from '../libs/conf';

describe('@logos-os/conf library', () => {
  test('parses #[namespace::action] action verb grammar', () => {
    expect(isActionRef('#[banner::dismiss]')).toBe(true);
    expect(isActionRef('#[audio::toggle-mute]')).toBe(true);
    expect(isActionRef('plain string')).toBe(false);
    expect(isActionRef('#[variables:brand:name]')).toBe(false);

    expect(parseActionRef('#[banner::dismiss]')).toEqual({
      raw: '#[banner::dismiss]',
      namespace: 'banner',
      action: 'dismiss',
      key: 'banner::dismiss',
    });
  });

  test('normalizes both canonical {:props :schema :data} IR and flat legacy objects', () => {
    const canonical = normalizeToIR({
      props: { ariaLabel: 'Support LOGOS', onClose: '#[banner::dismiss]' },
      schema: { ariaLabel: { type: 'text' } },
      data: { api: { example: true, retrieve: {} } },
    });
    expect(canonical.props.ariaLabel).toBe('Support LOGOS');
    expect(canonical.schema).toEqual({ ariaLabel: { type: 'text' } });
    expect(canonical.data).toEqual({ api: { example: true, retrieve: {} } });

    const flat = normalizeToIR({ title: 'Hello' });
    expect(flat).toEqual({ props: { title: 'Hello' }, schema: {}, data: {} });
  });

  test('binds data-source-agnostic adapters + controller actions into surface API', () => {
    let dismissed = false;
    const surface = createConfSurface({
      adapters: [
        createMemoryAdapter({
          banner: {
            props: {
              ariaLabel: 'Support LOGOS',
              on: { close: '#[banner::dismiss]' },
            },
            schema: { ariaLabel: { type: 'text', required: true } },
            data: { api: { example: true, retrieve: {} } },
          },
        }),
      ],
      actions: {
        banner: {
          dismiss: () => {
            dismissed = true;
            return 'closed';
          },
        },
      },
    });

    const view = surface.resolveView('banner');
    expect(view.id).toBe('banner');
    expect(view.props.ariaLabel).toBe('Support LOGOS');
    expect(typeof view.actions['on.close']).toBe('function');
    expect(view.actions['banner::dismiss']()).toBe('closed');
    expect(dismissed).toBe(true);
    expect(surface.invoke('#[banner::dismiss]')).toBe('closed');
  });

  test('supports priority adapter chaining via createLoaderAdapter', () => {
    const map = new Map<string, unknown>([['hero', { props: { title: 'From Loader' }, schema: {}, data: {} }]]);
    const surface = createConfSurface({
      adapters: [
        createLoaderAdapter({
          name: 'edn',
          has: (id) => map.has(id),
          load: (id) => map.get(id),
          keys: () => Array.from(map.keys()),
        }),
      ],
    });
    expect(surface.getProps('hero')).toEqual({ title: 'From Loader' });
    expect(surface.listIds()).toEqual(['hero']);
  });

  test('action registry throws on unknown action verbs', () => {
    const reg = createActionRegistry();
    expect(() => reg.invoke('#[missing::verb]')).toThrow(/Unknown action/);
  });

  test('typology helpers resolve metrics and collection items schema-agnostically', () => {
    const metrics = resolveMetrics(
      [{ key: 'githubStars', label: 'Stars', glyph: '★' }],
      { githubStars: '126,933' },
    );
    expect(metrics[0]?.resolvedValue).toBe('126,933');

    const ir = normalizeToIR({
      props: { items: [{ id: 1 }, { id: 2 }] },
      schema: { items: { type: 'list' } },
      data: { adapter: 'memory', api: { retrieve: {} } },
    });
    expect(resolveItems<{ id: number }>(ir)).toEqual([{ id: 1 }, { id: 2 }]);
  });
});
