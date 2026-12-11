export function attendancePercentage(present: number, total: number) { return total > 0 ? Math.round(present / total * 100) : 0; }
export function localDate(timezone = 'Asia/Kolkata', date = new Date()) { return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date); }
export function matchDescriptor(probe: ArrayLike<number>, candidates: { id: string; face_descriptor: number[] | null }[], threshold = 0.5) {
  if (probe.length !== 128 || Array.from(probe).some(x => !Number.isFinite(x))) return null;
  let best: { id: string; distance: number } | null = null;
  for (const student of candidates) {
    const descriptor = student.face_descriptor;
    if (!descriptor || descriptor.length !== 128) continue;
    const distance = Math.sqrt(descriptor.reduce((sum, value, i) => sum + (value - (probe[i] ?? 0)) ** 2, 0));
    if (Number.isFinite(distance) && distance < threshold && (!best || distance < best.distance)) best = { id: student.id, distance };
  }
  return best;
}
export function csvCell(value: unknown) { const text = String(value ?? ''); return '"' + (/^[=+@\-\t\r]/.test(text) ? "'" : '') + text.replaceAll('"', '""') + '"'; }
export function exportCsv(rows: unknown[][], filename: string) {
  const blob = new Blob(['\uFEFF' + rows.map(row => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}
