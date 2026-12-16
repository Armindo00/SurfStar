/** Insert spaces into unbroken tokens so jsPDF splitTextToSize can wrap them. */
export function wrapLongTokens(text: string, maxTokenLen = 18): string {
  if (!text || maxTokenLen < 4) return text
  return text
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part) || part.length <= maxTokenLen) return part
      const chunks: string[] = []
      for (let i = 0; i < part.length; i += maxTokenLen) {
        chunks.push(part.slice(i, i + maxTokenLen))
      }
      return chunks.join(' ')
    })
    .join('')
}
