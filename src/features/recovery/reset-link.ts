export function readResetLink(search: string): { token: string } | { token?: undefined } {
  const params = new URLSearchParams(search);
  const token = params.get('token');
  if (params.has('error') || !token?.trim()) return {};
  return { token };
}