export const TAG_COLORS = [
  { name: 'Red', value: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
  { name: 'Orange', value: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
  { name: 'Yellow', value: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' },
  { name: 'Green', value: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
  { name: 'Blue', value: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
  { name: 'Indigo', value: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300' },
  { name: 'Purple', value: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
  { name: 'Pink', value: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300' },
  { name: 'Gray', value: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300' },
];

export function getRandomTagColor(): string {
  const colorKeys = ['red', 'blue', 'green', 'yellow', 'purple', 'pink', 'indigo', 'orange'];
  return colorKeys[Math.floor(Math.random() * colorKeys.length)];
}

export function getTailwindColorClasses(color: string): string {
  const colorMap: Record<string, string> = {
    red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
    green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
    pink: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300',
    indigo: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
    orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
    gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return colorMap[color] || colorMap.gray;
}
