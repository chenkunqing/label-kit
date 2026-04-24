export type TagColorKey =
  | 'default'
  | 'blue'
  | 'green'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'sky'
  | 'cyan'
  | 'pink'
  | 'purple';

export interface TagEntity {
  id: string;
  name: string;
  color?: string;
  createdAt?: string;
}

export interface TagSuggestionItem {
  id: string;
  name: string;
  createdAt?: string;
  isCreateOption?: boolean;
}

export interface TagChipStyle {
  backgroundColor: string;
  color: string;
  borderColor: string;
}

export interface ResolveTagIdsOptions<TTag extends Pick<TagEntity, 'id' | 'name'>> {
  names: string[];
  existing: TTag[];
  create: (name: string) => Promise<TTag | null | undefined>;
  matches?: (tag: TTag, name: string) => boolean;
}

export interface ComputeHashtagTagChangesOptions {
  previousContent: string;
  nextContent: string;
  existingTagIds: string[];
  resolveTagIds: (names: string[]) => Promise<string[]>;
}

export interface HashtagTagChanges {
  nextTagNames: string[];
  previousTagNames: string[];
  nextTagIds: string[];
  previousTagIds: string[];
  toAdd: string[];
  toRemove: string[];
}
