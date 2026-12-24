// Form doğrulamaları: hata varsa İngilizce mesaj, yoksa boş metin döner.
export function validateUsername(value) {
  const name = value.trim();
  if (!name) return 'Please enter your name.';
  if (name.length < 2) return 'Name must be at least 2 characters.';
  if (name.length > 20) return 'Name can be at most 20 characters.';
  return '';
}

export function validatePlaylist({ name, description }, playlists, currentId) {
  const errors = {};
  const trimmed = name.trim();
  if (!trimmed) errors.name = 'Playlist name is required.';
  else if (trimmed.length < 2) errors.name = 'Name must be at least 2 characters.';
  else if (trimmed.length > 40) errors.name = 'Name can be at most 40 characters.';
  else if (playlists.some((p) => p.id !== currentId && p.name.toLowerCase() === trimmed.toLowerCase())) {
    errors.name = 'You already have a playlist with this name.';
  }
  if (description.trim().length > 120) errors.description = 'Description can be at most 120 characters.';
  return errors;
}
