import { buildFreshAvatarUrl, renderAvatarImage } from './driver-avatar.js';

export async function loadPassengerQueue(supabase, containerEl) {
  const { data, error } = await supabase
    .from('public_driver_queue')
    .select(`
      id,
      route_id,
      plate_number,
      status,
      created_at,
      driver_name,
      driver_avatar_url,
      driver_avatar_updated_at
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  containerEl.innerHTML = '';

  for (const row of data ?? []) {
    const card = document.createElement('div');
    card.className = 'queue-card';

    const img = document.createElement('img');
    img.alt = row.driver_name || 'صورة السائق';
    renderAvatarImage(img, row.driver_avatar_url, row.driver_avatar_updated_at);

    const info = document.createElement('div');
    info.innerHTML = `
      <strong>${row.driver_name || 'سائق'}</strong>
      <div>اللوحة: ${row.plate_number || '—'}</div>
      <div>الحالة: ${row.status || 'في الانتظار'}</div>
    `;

    card.append(img, info);
    containerEl.appendChild(card);
  }
}

export { buildFreshAvatarUrl };
