// Hands a finished file to the visitor
export const save = (file: File) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
/** Phones and tablets can send a picture straight to Instagram and other apps */
export const canShare = () => matchMedia('(pointer:coarse)').matches && !!navigator.canShare?.({ files: [new File([], 'a.png', { type: 'image/png' })] });
/** 'shared', or 'saved' where sharing did not work, or '' when the visitor changed their mind */
export async function share(file: File): Promise<'shared' | 'saved' | ''> {
  try { await navigator.share({ files: [file] }); return 'shared'; } catch (e) { if ((e as Error).name === 'AbortError') return ''; }
  save(file);
  return 'saved';
}
export const png = (cv: HTMLCanvasElement, name: string) => new Promise<File>((done, fail) => {
  cv.toBlob((b) => (b ? done(new File([b], name, { type: 'image/png' })) : fail(new Error('no image'))), 'image/png');
});
