import { useState, useEffect } from 'react';
import { getTagsForRepo, getTags, createTag, addRepoToTag, removeRepoFromTag } from '../../services/db';
import { TAG_COLORS, getTailwindColorClasses } from '../../utils/tagColors';
import { useTranslation } from 'react-i18next';

interface TagManagerProps {
  repoId: string;
  onTagsChange?: () => void;
}

export function TagManager({ repoId, onTagsChange }: TagManagerProps) {
  const { t } = useTranslation();
  const [repoTags, setRepoTags] = useState<Array<{ id: string; name: string; color: string }>>([]);
  const [allTags, setAllTags] = useState<Array<{ id: string; name: string; color: string; repoIds: string[] }>>([]);
  const [newTagName, setNewTagName] = useState('');
  const [selectedColor, setSelectedColor] = useState(TAG_COLORS[0].value);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    loadTags();
  }, [repoId]);

  const loadTags = async () => {
    const tags = await getTagsForRepo(repoId);
    setRepoTags(tags.map((t) => ({ id: t.id, name: t.name, color: t.color })));
    
    const allTagsData = await getTags();
    setAllTags(allTagsData);
  };

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return;

    const colorKey = TAG_COLORS.find((c) => c.value === selectedColor)?.name.toLowerCase() || 'gray';
    await createTag(newTagName.trim(), colorKey, [repoId]);
    setNewTagName('');
    setShowCreateForm(false);
    await loadTags();
    onTagsChange?.();
  };

  const handleAddExistingTag = async (tagId: string) => {
    await addRepoToTag(tagId, repoId);
    await loadTags();
    onTagsChange?.();
  };

  const handleRemoveTag = async (tagId: string) => {
    await removeRepoFromTag(tagId, repoId);
    await loadTags();
    onTagsChange?.();
  };

  const availableTags = allTags.filter((tag) => !tag.repoIds.includes(repoId));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {repoTags.map((tag) => (
          <span
            key={tag.id}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getTailwindColorClasses(tag.color)}`}
          >
            {tag.name}
            <button
              onClick={() => handleRemoveTag(tag.id)}
              className="hover:opacity-75"
              aria-label={t('tags.remove')}
            >
              ×
            </button>
          </span>
        ))}

        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
        >
          +
        </button>
      </div>

      {showCreateForm && (
        <div className="space-y-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {t('tags.tagName')}
            </label>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder={t('tags.placeholder')}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              onKeyDown={(e) => e.key === 'Enter' && handleCreateTag()}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {t('tags.color')}
            </label>
            <div className="flex flex-wrap gap-2">
              {TAG_COLORS.map((colorOption) => (
                <button
                  key={colorOption.name}
                  onClick={() => setSelectedColor(colorOption.value)}
                  className={`w-8 h-8 rounded-full ${colorOption.value} ${
                    selectedColor === colorOption.value ? 'ring-2 ring-offset-2 ring-blue-500' : ''
                  }`}
                  aria-label={colorOption.name}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleCreateTag}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              {t('tags.create')}
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      )}

      {availableTags.length > 0 && (
        <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{t('tags.addExisting')}</p>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => handleAddExistingTag(tag.id)}
                className={`px-3 py-1 rounded-full text-sm font-medium ${getTailwindColorClasses(tag.color)} hover:opacity-75`}
              >
                + {tag.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
