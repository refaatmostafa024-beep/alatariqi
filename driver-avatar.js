const ALLOWED_MIME_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export function buildFreshAvatarUrl(avatarUrl, version = Date.now()) {
  if (!avatarUrl) return '/assets/default-driver.png';
  const baseUrl = avatarUrl.split('?')[0];
  return `${baseUrl}?v=${encodeURIComponent(version)}`;
}

export function renderAvatarImage(imgElement, src, version = null) {
  if (!imgElement) return;
  const finalSrc = version ? buildFreshAvatarUrl(src, version) : src || '/assets/default-driver.png';
  imgElement.onerror = () => {
    imgElement.onerror = null;
    imgElement.src = '/assets/default-driver.png';
  };
  imgElement.src = finalSrc;
}

export async function uploadAndDisplayDriverAvatar(supabase, file, imgElement) {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error('يجب تسجيل الدخول أولاً لرفع الصورة.');

  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) throw new Error('الصيغة غير مدعومة. اختر JPG أو PNG أو WEBP.');
  if (file.size > MAX_AVATAR_BYTES) throw new Error('حجم الصورة يجب ألا يتجاوز 2 MB.');

  const filePath = `${user.id}/avatar.${ext}`;
  const version = Date.now();

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(filePath, file, { upsert: true, contentType: file.type, cacheControl: '60' });
  if (uploadError) throw uploadError;

  const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(filePath);
  const cleanUrl = publicUrlData.publicUrl;

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: cleanUrl, avatar_updated_at: new Date(version).toISOString() })
    .eq('id', user.id);
  if (updateError) throw updateError;

  const freshUrl = buildFreshAvatarUrl(cleanUrl, version);
  renderAvatarImage(imgElement, freshUrl);
  return freshUrl;
}
