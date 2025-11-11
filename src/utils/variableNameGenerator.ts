/**
 * Generates a camelCase variable name from a label string.
 * Example: "What's your name?" -> "whatsYourName"
 */
export function generateVariableName(label: string, existingNames: string[] = []): string {
  // Remove special characters and convert to words
  const words = label
    .replace(/[^\w\s]/g, '') // Remove special chars
    .trim()
    .split(/\s+/) // Split on whitespace
    .filter(word => word.length > 0);

  if (words.length === 0) {
    return generateUniqueName('variable', existingNames);
  }

  // Convert to camelCase
  const camelCase = words
    .map((word, index) => {
      const lowerWord = word.toLowerCase();
      return index === 0 ? lowerWord : lowerWord.charAt(0).toUpperCase() + lowerWord.slice(1);
    })
    .join('');

  // Ensure it starts with a letter (if it doesn't, prepend 'var')
  const validName = /^[a-zA-Z]/.test(camelCase) ? camelCase : `var${camelCase}`;

  // Make it unique if it already exists
  return generateUniqueName(validName, existingNames);
}

/**
 * Ensures a variable name is unique by appending a number if necessary
 */
function generateUniqueName(baseName: string, existingNames: string[]): string {
  if (!existingNames.includes(baseName)) {
    return baseName;
  }

  let counter = 2;
  let uniqueName = `${baseName}${counter}`;
  
  while (existingNames.includes(uniqueName)) {
    counter++;
    uniqueName = `${baseName}${counter}`;
  }

  return uniqueName;
}

