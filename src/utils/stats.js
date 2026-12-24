// İstatistik ve öneriler yalnızca gerçek dinleme verisinden hesaplanır.

export const totalPlays = (playCounts) => Object.values(playCounts).reduce((sum, n) => sum + n, 0);

function weightBy(songs, playCounts, favorites, key) {
  const weights = {};
  songs.forEach((song) => {
    const weight = (playCounts[song.id] || 0) + (favorites.includes(song.id) ? 2 : 0);
    if (weight) weights[song[key]] = (weights[song[key]] || 0) + weight;
  });
  return weights;
}

// Hiç dinleme yoksa null
export function topGenre(songs, playCounts) {
  const entries = Object.entries(weightBy(songs, playCounts, [], 'genre'));
  if (!entries.length) return null;
  return entries.sort((a, b) => b[1] - a[1])[0][0];
}

// Favori ve dinlemelerdeki tür/mood ağırlığına göre sıralar
export function recommend(songs, playCounts, favorites, recentIds, limit = 8) {
  const genres = weightBy(songs, playCounts, favorites, 'genre');
  const moods = weightBy(songs, playCounts, favorites, 'mood');
  const score = (song) =>
    (genres[song.genre] || 0) * 2 +
    (moods[song.mood] || 0) -
    (playCounts[song.id] || 0) -
    (recentIds.includes(song.id) ? 100 : 0) -
    (favorites.includes(song.id) ? 50 : 0);
  // Veri yoksa öne çıkanlar dışındaki şarkılar gösterilir
  const personal = Object.keys(genres).length > 0;
  const pool = personal ? songs : songs.filter((song) => !song.featured);
  return [...pool].sort((a, b) => score(b) - score(a)).slice(0, limit);
}

export function related(songs, song, limit = 6) {
  const score = (s) => (s.album === song.album ? 3 : 0) + (s.genre === song.genre ? 2 : 0) + (s.mood === song.mood ? 1 : 0);
  return songs
    .filter((s) => s.id !== song.id && score(s) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}
