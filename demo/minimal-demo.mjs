import {
  buildHashtagSuggestionItems,
  computeHashtagTagChanges,
  getTagChipStyle,
  highlightHashtags,
  parseHashtags,
  resolveTagIds,
} from '../dist/index.js';

const existingLabels = [
  { id: 'label-1', name: 'design' },
  { id: 'label-2', name: 'roadmap' },
];

async function createLabel(name) {
  const created = { id: `created-${name}`, name };
  existingLabels.push(created);
  return created;
}

console.log('parseHashtags');
console.log(parseHashtags('<p>#design #2026-04-24 #ND17027/V1 #FF0000</p>'));
console.log('');

console.log('highlightHashtags');
console.log(highlightHashtags('<p>#design #roadmap</p>'));
console.log('');

console.log('buildHashtagSuggestionItems');
console.log(buildHashtagSuggestionItems(existingLabels, 'new-label'));
console.log('');

console.log('getTagChipStyle');
console.log(getTagChipStyle('blue'));
console.log('');

const resolvedIds = await resolveTagIds({
  names: ['design', 'new-label'],
  existing: existingLabels,
  create: createLabel,
});

console.log('resolveTagIds');
console.log(resolvedIds);
console.log('');

const changes = await computeHashtagTagChanges({
  previousContent: '<p>#design #roadmap</p>',
  nextContent: '<p>#design #new-label</p>',
  existingTagIds: ['label-1', 'label-2'],
  resolveTagIds: (names) =>
    resolveTagIds({
      names,
      existing: existingLabels,
      create: createLabel,
    }),
});

console.log('computeHashtagTagChanges');
console.log(changes);
