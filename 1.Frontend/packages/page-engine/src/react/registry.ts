/** @purpose Creates instance-scoped registries for page blocks without application imports or global mutation. */
import { builtinPageBlocks } from './blocks.js';
import type { PageBlockDefinition, PageRegistry } from './types.js';

export function createPageRegistry(definitions: readonly PageBlockDefinition[] = builtinPageBlocks): PageRegistry {
  const blocks = new Map<string, PageBlockDefinition>();
  const registry: PageRegistry = {
    registerBlock(definition, options) {
      if (!/^[a-zA-Z][\w.-]{0,79}$/.test(definition.type) || !definition.component) throw new Error('Invalid page block definition.');
      if (blocks.has(definition.type) && !options?.replace) throw new Error(`Page block already registered: ${definition.type}`);
      blocks.set(definition.type, Object.freeze({ ...definition }));
      return registry;
    },
    getBlock: type => blocks.get(type),
    listBlocks: () => [...blocks.values()],
  };
  definitions.forEach(definition => registry.registerBlock(definition));
  return registry;
}
