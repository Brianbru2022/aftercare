function toLetterSequence(index: number) {
  let current = index;
  let result = "";

  while (current >= 0) {
    result = String.fromCharCode((current % 26) + 65) + result;
    current = Math.floor(current / 26) - 1;
  }

  return result;
}

function normalizeLetter(value?: string) {
  return (value?.trim().toUpperCase() || "A").replace(/[^A-Z]/g, "") || "A";
}

function letterToIndex(value?: string) {
  const normalized = normalizeLetter(value);
  let index = 0;

  for (let pointer = 0; pointer < normalized.length; pointer += 1) {
    index = index * 26 + (normalized.charCodeAt(pointer) - 64);
  }

  return index - 1;
}

export function generatePlotNumbers(input: {
  formatExample: string;
  quantity: number;
}) {
  const quantity = Math.max(1, input.quantity);
  const formatExample = input.formatExample.trim();

  if (!formatExample) {
    return Array.from({ length: quantity }, (_, index) => `Plot ${index + 1}`);
  }

  const trailingNumber = formatExample.match(/^(.*?)(\d+)$/);
  if (trailingNumber) {
    const [, prefix, numberSegment] = trailingNumber;
    const startNumber = Number(numberSegment);
    return Array.from({ length: quantity }, (_, index) => `${prefix}${startNumber + index}`);
  }

  const trailingLettersAfterNumber = formatExample.match(/^(.*?\d+)([A-Za-z]+)$/);
  if (trailingLettersAfterNumber) {
    const [, prefix, letters] = trailingLettersAfterNumber;
    const startLetterIndex = letterToIndex(letters);
    return Array.from({ length: quantity }, (_, index) => `${prefix}${toLetterSequence(startLetterIndex + index)}`);
  }

  const lettersOnly = formatExample.match(/^[A-Za-z]+$/);
  if (lettersOnly && formatExample.length > 1) {
    return Array.from({ length: quantity }, (_, index) => `${formatExample} ${index + 1}`);
  }

  if (lettersOnly && formatExample.length === 1) {
    return Array.from({ length: quantity }, (_, index) => `${formatExample}${index + 1}`);
  }

  const trailingLetters = formatExample.match(/^(.*?)([A-Za-z]+)$/);
  if (trailingLetters && /\d/.test(trailingLetters[1])) {
    const [, prefix, letters] = trailingLetters;
    const startLetterIndex = letterToIndex(letters);
    return Array.from({ length: quantity }, (_, index) => `${prefix}${toLetterSequence(startLetterIndex + index)}`);
  }

  return Array.from({ length: quantity }, (_, index) => `${formatExample} ${index + 1}`);
}
