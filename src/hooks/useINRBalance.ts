import useSWR from 'swr';

export function useINRBalance() {
  return useSWR('/api/wallet/inr', fetcher, { refreshInterval: 5000 });
}

async function fetcher(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}
