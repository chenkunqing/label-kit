import { parseHashtags } from './hashtags.js';
import type {
  ComputeHashtagTagChangesOptions,
  HashtagTagChanges,
  ResolveTagIdsOptions,
  TagEntity,
} from './types.js';

export async function resolveTagIds<TTag extends Pick<TagEntity, 'id' | 'name'>>(
  options: ResolveTagIdsOptions<TTag>,
): Promise<string[]> {
  if (options.names.length === 0) return [];

  const matches = options.matches ?? ((tag: TTag, name: string) => tag.name === name);
  const knownTags = [...options.existing];
  const ids: string[] = [];

  for (const name of options.names) {
    let existing = knownTags.find((tag) => matches(tag, name));

    if (!existing) {
      const created = await options.create(name);
      if (created) {
        knownTags.push(created);
        existing = created;
      }
    }

    if (existing) {
      ids.push(existing.id);
    }
  }

  return ids;
}

export async function computeHashtagTagChanges(
  options: ComputeHashtagTagChangesOptions,
): Promise<HashtagTagChanges> {
  const nextTagNames = parseHashtags(options.nextContent);
  const previousTagNames = parseHashtags(options.previousContent);
  const nextTagIds = await options.resolveTagIds(nextTagNames);
  const previousTagIds = await options.resolveTagIds(previousTagNames);
  const nextTagIdSet = new Set(nextTagIds);
  const existingTagIdSet = new Set(options.existingTagIds);

  return {
    nextTagNames,
    previousTagNames,
    nextTagIds,
    previousTagIds,
    toAdd: nextTagIds.filter((id) => !existingTagIdSet.has(id)),
    toRemove: previousTagIds.filter((id) => !nextTagIdSet.has(id)),
  };
}
