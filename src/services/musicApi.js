const API_URL = 'https://itunes.apple.com/search';

export async function searchOnlineMusic(query, signal) {
  const term = query.trim();

  if (!term) return [];

  const url =
    `${API_URL}?term=${encodeURIComponent(term)}` +
    '&media=music&entity=song&limit=100&country=TR';

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error('Music search failed.');
  }

  const data = await response.json();

  const tracks = (data.results || [])
    .filter((track) => track.trackId && track.previewUrl)
    .map((track) => ({
      id: `itunes-${track.trackId}`,
      title: track.trackName || 'Unknown song',
      artist: track.artistName || 'Unknown artist',
      album: track.collectionName || 'Single',
      genre: track.primaryGenreName || 'Other',
      duration: 30,
      mood: null,
      featured: false,

      cover: {
        uri: track.artworkUrl100,
      },

      audio: {
        uri: track.previewUrl,
      },

      source: 'itunes',
      trackUrl: track.trackViewUrl || '',
    }));

  return [...new Map(
    tracks.map((track) => [track.id, track])
  ).values()];
}