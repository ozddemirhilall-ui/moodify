// Oynatma sırası için saf (yan etkisiz) fonksiyonlar.

// Shuffle açıksa mevcut şarkı başa alınır, kalanlar karıştırılır (Fisher-Yates).
export function buildOrder(queue, currentId, shuffle, random = Math.random) {
  if (!shuffle) return [...queue];
  const rest = queue.filter((id) => id !== currentId);
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [currentId, ...rest];
}

// step: +1 sonraki, -1 önceki. wrap kapalıyken liste dışına çıkılırsa null döner.
export function neighbour(order, currentId, step, wrap) {
  const index = order.indexOf(currentId);
  if (index === -1) return null;
  const target = index + step;
  if (target >= 0 && target < order.length) return order[target];
  if (!wrap) return null;
  return order[(target + order.length) % order.length];
}
