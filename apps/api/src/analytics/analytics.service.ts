import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getAnalytics() {
    try {
      const [
        totalUsers,
        totalOrders,
        totalProducts,
        pendingRepairs,
        pendingUpiPayments,
        orders,
        recentOrdersRaw,
        recentRepairsRaw,
      ] = await Promise.all([
        this.prisma.user.count(),
        this.prisma.order.count(),
        this.prisma.product.count(),
        this.prisma.repairQuery.count({ where: { status: 'PENDING' } }),
        this.prisma.payment.count({ where: { status: 'AWAITING_VERIFICATION' } }),
        this.prisma.order.findMany({
          select: {
            totalAmount: true,
            status: true,
            createdAt: true,
          },
        }),
        this.prisma.order.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { email: true, firstName: true, lastName: true } },
            payment: { select: { status: true, method: true, upiReference: true } },
          },
        }),
        this.prisma.repairQuery.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

      // Calculate total revenue (non-cancelled orders)
      const totalRevenue = orders
        .filter((o) => o.status !== 'CANCELLED')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

      // Order status distribution
      const orderStatusDistribution: Record<string, number> = {
        PENDING: 0,
        CONFIRMED: 0,
        PROCESSING: 0,
        SHIPPED: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      };

      orders.forEach((o) => {
        const s = o.status as string;
        if (orderStatusDistribution[s] !== undefined) {
          orderStatusDistribution[s]++;
        } else {
          orderStatusDistribution[s] = 1;
        }
      });

      // Monthly sales chart (last 6 months)
      const months = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ];
      const now = new Date();
      const last6Months: { name: string; year: number; monthIdx: number }[] =
        [];

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        last6Months.push({
          name: months[d.getMonth()],
          year: d.getFullYear(),
          monthIdx: d.getMonth(),
        });
      }

      const categories = last6Months.map((m) => m.name);
      const revenue = last6Months.map((m) => {
        return orders
          .filter((o) => {
            const od = new Date(o.createdAt);
            return (
              od.getFullYear() === m.year &&
              od.getMonth() === m.monthIdx &&
              o.status !== 'CANCELLED'
            );
          })
          .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      });

      const orderCounts = last6Months.map((m) => {
        return orders.filter((o) => {
          const od = new Date(o.createdAt);
          return od.getFullYear() === m.year && od.getMonth() === m.monthIdx;
        }).length;
      });

      // Format recent orders
      const recentOrders = recentOrdersRaw.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber || `ORD-${o.id.slice(0, 6).toUpperCase()}`,
        totalAmount: Number(o.totalAmount),
        status: o.status,
        createdAt: o.createdAt.toISOString(),
        user: o.user
          ? {
              email: o.user.email || '',
              name:
                `${o.user.firstName || ''} ${o.user.lastName || ''}`.trim() ||
                'Customer',
            }
          : undefined,
        payment: o.payment
          ? {
              status: o.payment.status,
              method: o.payment.method,
              utr: o.payment.upiReference || undefined,
            }
          : undefined,
      }));

      // Format recent repair queries
      const recentRepairQueries = recentRepairsRaw.map((q) => ({
        id: q.id,
        referenceNumber:
          q.referenceNumber || `REP-${q.id.slice(0, 6).toUpperCase()}`,
        name: q.customerName,
        phone: q.customerPhone,
        deviceBrand: q.deviceModel.split(' ')[0] || 'Phone',
        deviceModel: q.deviceModel,
        issue: q.issueDesc,
        status: q.status,
        createdAt: q.createdAt.toISOString(),
      }));

      return {
        totalUsers,
        totalOrders,
        totalRevenue,
        pendingRepairs,
        pendingUpiPayments,
        totalProducts,
        monthlyChart: {
          categories,
          revenue,
          orders: orderCounts,
        },
        orderStatusDistribution,
        recentOrders,
        recentRepairQueries,
      };
    } catch (e: any) {
      console.warn('Analytics query error, returning baseline:', e.message);
      return {
        totalUsers: 0,
        totalOrders: 0,
        totalRevenue: 0,
        pendingRepairs: 0,
        pendingUpiPayments: 0,
        totalProducts: 0,
        monthlyChart: {
          categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          revenue: [0, 0, 0, 0, 0, 0],
          orders: [0, 0, 0, 0, 0, 0],
        },
        orderStatusDistribution: {
          PENDING: 0,
          CONFIRMED: 0,
          PROCESSING: 0,
          SHIPPED: 0,
          DELIVERED: 0,
          CANCELLED: 0,
        },
        recentOrders: [],
        recentRepairQueries: [],
      };
    }
  }
}
