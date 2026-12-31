import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthProvider';
import { fetchHousehold } from './api';

// data: undefined = todavía no se sabe; null = sin hogar
export function useHousehold() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['household', user?.id], queryFn: () => fetchHousehold(user!.id), enabled: !!user });
}
