export function getRequestInit(method: string, token?: string): RequestInit {
  const requestToken = token ? token : localStorage.getItem('token');
  return {
    method: method,
    headers: {
      'Content-Type': 'application/json',
      'FakeAuth': requestToken || '',
    }
  }
}
