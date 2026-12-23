import { uid } from './core.js';
export async function preparePhoto(file) {
  if (!file || !/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type)) throw new Error('Choisissez une photo JPEG, PNG, WebP, HEIC ou AVIF.');
  if (file.size > 25 * 1024 * 1024) throw new Error('Cette photo dépasse 25 Mo.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.src = url;
    await image.decode().catch(() => { throw new Error('Photo non lisible sur cet appareil. Essayez le format JPEG.'); });
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1500 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.84));
    if (!blob) throw new Error('Conversion de la photo impossible.');
    return { id: `${uid()}.jpg`, blob };
  } finally { URL.revokeObjectURL(url); }
}
export function referencedImages(recipes) {
  return new Set(recipes.flatMap(r => [r.photo, ...r.steps.flatMap(s => s.photos ?? [])]).filter(Boolean));
}
export function builtinImageIds(recipes, images) {
  return [...referencedImages(recipes)].filter(id=>/^dish-[a-z0-9-]+\.jpg$/.test(id)&&!images.has(id));
}

