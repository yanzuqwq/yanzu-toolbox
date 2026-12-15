import colos from './cloudflare-colos.mjs';

const noStore = { 'Cache-Control': 'private, no-store' };
const rounded = (value, limit) => {
  if (typeof value !== 'string' || !value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) && Math.abs(number) <= limit ? Math.round(number) : null;
};

export function downloadRoute(request) {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: { ...noStore, Allow: 'GET' } });
  }
  // Runtime metadata for this incoming request, never headers supplied by the client.
  const { colo: code, country, latitude, longitude } = request.cf ?? {};
  const site = /^[A-Z]{3}$/.test(code ?? '') && colos[code];
  const lat = rounded(latitude, 90);
  const lng = rounded(longitude, 180);
  const identified = /^[A-Z]{2}$/.test(country ?? '') && country !== 'XX' && country !== 'T1';
  return Response.json({
    edge: site ? { code, city: site[0], lat: site[1], lng: site[2] } : null,
    destination: identified && lat !== null && lng !== null ? { country, lat, lng } : null,
  }, { headers: noStore });
}
