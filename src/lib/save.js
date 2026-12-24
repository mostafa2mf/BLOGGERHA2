/** Hands the person a file. Answers null when they said no, and false when this place cannot, so the caller can offer another way. */
export async function saveFile(filename, blob) {
  if (window.claude?.use) {
    try {
      const downloads = await window.claude.use('downloads');
      if (!downloads) return false;
      await downloads.save({ filename, data: blob });
      return true;
    } catch (e) {
      return e?.code === 'declined' ? null : false;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}
