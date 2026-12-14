import { useQuery } from '@tanstack/react-query';
import { orderService } from '@/services/order/orderService';
import { useAuthStore } from '@/store';

export const orderKeys = {
  myOrders: (userId: string) => ['orders', 'mine', userId] as const,
  detail: (orderId: string, userId: string) => ['orders', 'detail', orderId, userId] as const,
};

export function useMyOrdersQuery() {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: orderKeys.myOrders(userId ?? ''),
    queryFn: ({ signal }) => orderService.getMyOrders(userId!, signal),
    enabled: Boolean(userId),
  });
}

export function useOrderDetailQuery(orderId: string | undefined) {
  const userId = useAuthStore((state) => state.user?.id);
  return useQuery({
    queryKey: orderKeys.detail(orderId ?? '', userId ?? ''),
    queryFn: ({ signal }) => orderService.getOrderById(orderId!, userId!, signal),
    enabled: Boolean(orderId && userId),
  });
}
