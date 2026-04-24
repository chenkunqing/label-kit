import type { TagEntity, TagSuggestionItem } from './types.js';

export const HASHTAG_NAME_SOURCE = '[\\p{L}\\p{N}_\\-/]+';
export const HASHTAG_QUERY_SOURCE = '[\\p{L}\\p{N}_\\-/]*';

const HEX_COLOR_REGEX = /^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/;

export function isHexColor(tag: string): boolean {
  return HEX_COLOR_REGEX.test(tag);
}

export function createHashtagRegex(): RegExp {
  return new RegExp(`(?:^|[\\s\\u00A0])#(${HASHTAG_NAME_SOURCE})`, 'gu');
}

export function createInlineHashtagRegex(): RegExp {
  return new RegExp(`(?:^|(?<=[\\s\\u00A0]))#(${HASHTAG_NAME_SOURCE})`, 'gu');
}

export function parseHashtags(html: string): string[] {
  const text = html.replace(/<[^>]*>/g, ' ');
  const regex = createHashtagRegex();
  const tags = new Set<string>();

  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (!isHexColor(match[1])) {
      tags.add(match[1]);
    }
  }

  return Array.from(tags);
}

export function highlightHashtags(html: string, className = 'hashtag-tag'): string {
  return html.replace(/(<[^>]*>)|([^<]+)/g, (match, tag, text) => {
    if (tag) return tag;

    const regex = createInlineHashtagRegex();
    return text.replace(regex, (full: string, name: string) => {
      if (isHexColor(name)) return full;

      const prefix = full.slice(0, full.indexOf('#'));
      return `${prefix}<span class="${className}">#${name}</span>`;
    });
  });
}

export function buildHashtagSuggestionItems<TTag extends TagEntity>(
  labels: TTag[],
  query: string,
  limit = 10,
): TagSuggestionItem[] {
  const normalizedQuery = query.trim();
  const lower = normalizedQuery.toLowerCase();

  const filtered = labels
    .filter((label) => label.name.toLowerCase().includes(lower))
    .map<TagSuggestionItem>((label) => ({
      id: label.id,
      name: label.name,
      createdAt: label.createdAt,
    }));

  if (normalizedQuery && !labels.some((label) => label.name === normalizedQuery)) {
    filtered.push({
      id: `__create__${normalizedQuery}`,
      name: normalizedQuery,
      createdAt: '',
      isCreateOption: true,
    });
  }

  return filtered.slice(0, limit);
}
