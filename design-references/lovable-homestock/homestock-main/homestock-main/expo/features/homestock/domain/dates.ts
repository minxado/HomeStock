const DAY = 86_400_000;

export function ago(at: number, now = Date.now()) {
  const minutes = Math.max(0, Math.round((now - at) / 60_000));
  if (minutes < 2) return "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (at >= start.getTime()) return `Hace ${Math.round(minutes / 60)} h`;
  if (at >= start.getTime() - DAY) return "Ayer";
  const days = Math.ceil((start.getTime() - at) / DAY);
  return days < 7 ? `Hace ${days} días` : days < 14 ? "Hace una semana" : `Hace ${Math.floor(days / 7)} semanas`;
}

export function greeting(now = new Date()) {
  const hour = now.getHours();
  return hour >= 5 && hour < 12 ? "Buenos días" : hour >= 12 && hour < 19 ? "Buenas tardes" : "Buenas noches";
}
