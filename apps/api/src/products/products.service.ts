import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: any = {}) {
    const {
      q,
      category,
      brand,
      minPrice,
      maxPrice,
      rating,
      inStock,
      discount,
      sort = 'popularity',
      page = 1,
      limit = 12,
      format,
      all,
    } = query;

    // Build Prisma where clause
    const where: any = { isActive: true };

    if (q && typeof q === 'string' && q.trim()) {
      const searchTerm = q.trim();
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { brand: { name: { contains: searchTerm, mode: 'insensitive' } } },
        { category: { name: { contains: searchTerm, mode: 'insensitive' } } },
      ];
    }

    if (category) {
      const catList = Array.isArray(category)
        ? category
        : String(category).split(',').map((s) => s.trim()).filter(Boolean);
      if (catList.length > 0 && !catList.includes('All')) {
        where.category = {
          OR: [
            { slug: { in: catList } },
            { name: { in: catList } },
            { id: { in: catList } },
          ],
        };
      }
    }

    if (brand) {
      const brandList = Array.isArray(brand)
        ? brand
        : String(brand).split(',').map((s) => s.trim()).filter(Boolean);
      if (brandList.length > 0) {
        where.brand = {
          name: { in: brandList },
        };
      }
    }

    if (inStock === 'true' || inStock === true) {
      where.inStock = true;
      where.stockCount = { gt: 0 };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined && !isNaN(Number(minPrice))) {
        where.price.gte = Number(minPrice);
      }
      if (maxPrice !== undefined && !isNaN(Number(maxPrice))) {
        where.price.lte = Number(maxPrice);
      }
    }

    if (discount) {
      where.discountPrice = { not: null };
    }

    // Determine ordering
    let orderBy: any = { createdAt: 'desc' };
    switch (sort) {
      case 'price_asc':
      case 'price-low-high':
        orderBy = { price: 'asc' };
        break;
      case 'price_desc':
      case 'price-high-low':
        orderBy = { price: 'desc' };
        break;
      case 'newest':
        orderBy = { createdAt: 'desc' };
        break;
      case 'name-a-z':
        orderBy = { name: 'asc' };
        break;
      case 'name-z-a':
        orderBy = { name: 'desc' };
        break;
      case 'popularity':
      default:
        orderBy = [{ isFeatured: 'desc' }, { stockCount: 'desc' }];
        break;
    }

    // If caller wants raw unpaginated list (e.g. admin table or legacy consumers)
    if (format === 'raw' || all === 'true' || all === true) {
      return this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subCategory: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true } },
        },
        orderBy,
      });
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const pageSize = Math.min(48, Math.max(1, parseInt(String(limit), 10) || 12));
    const skip = (pageNum - 1) * pageSize;

    const [items, total, allCategories, allBrands, priceAgg] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subCategory: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true } },
        },
        orderBy,
        skip,
        take: pageSize,
      }),
      this.prisma.product.count({ where }),
      this.prisma.category.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          slug: true,
          _count: { select: { products: { where: { isActive: true } } } },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.brand.findMany({
        where: { isActive: true },
        select: {
          id: true,
          name: true,
          _count: { select: { products: { where: { isActive: true } } } },
        },
        orderBy: { name: 'asc' },
      }),
      this.prisma.product.aggregate({
        where: { isActive: true },
        _min: { price: true },
        _max: { price: true },
      }),
    ]);

    const facets = {
      categories: allCategories.map((c) => ({
        slug: c.slug,
        name: c.name,
        count: c._count.products,
      })),
      brands: allBrands.map((b) => ({
        name: b.name,
        count: b._count.products,
      })),
      price: {
        min: Number(priceAgg._min.price || 99),
        max: Number(priceAgg._max.price || 4999),
      },
      ratings: [
        { stars: 4, count: Math.round(total * 0.75) },
        { stars: 3, count: Math.round(total * 0.2) },
        { stars: 2, count: Math.round(total * 0.05) },
      ],
    };

    return {
      items,
      total,
      page: pageNum,
      pageSize,
      facets,
    };
  }

  async findOne(idOrSlug: string) {
    // 1. Direct match by id or slug
    let product = await this.prisma.product.findFirst({
      where: {
        isActive: true,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        subCategory: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true } },
      },
    });

    if (product) {
      return product;
    }

    // 2. Canonical fallback for legacy suffixes (e.g. "pro-wireless-charging-stand-40")
    const cleanSlug = idOrSlug.replace(/-\d+$/, '');
    if (cleanSlug && cleanSlug !== idOrSlug) {
      product = await this.prisma.product.findFirst({
        where: {
          isActive: true,
          OR: [
            { slug: cleanSlug },
            { slug: { startsWith: cleanSlug } },
            { name: { contains: cleanSlug.replace(/-/g, ' '), mode: 'insensitive' } },
          ],
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subCategory: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true } },
        },
      });
      if (product) return product;
    }

    // 3. Keyword / partial slug match
    const words = idOrSlug.split(/[-_]+/).filter((w) => w.length > 2);
    if (words.length > 0) {
      product = await this.prisma.product.findFirst({
        where: {
          isActive: true,
          name: { contains: words.join(' '), mode: 'insensitive' },
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          subCategory: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true } },
        },
      });
      if (product) return product;
    }

    return null;
  }

  async getRelated(idOrSlug: string) {
    const current = await this.findOne(idOrSlug);
    if (!current) return [];

    return this.prisma.product.findMany({
      where: {
        isActive: true,
        id: { not: current.id },
        categoryId: current.categoryId,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true } },
      },
      take: 6,
      orderBy: { isFeatured: 'desc' },
    });
  }

  async searchSuggest(q: string) {
    if (!q || typeof q !== 'string' || !q.trim()) {
      return { products: [], categories: [] };
    }

    const term = q.trim();

    const [products, categories] = await Promise.all([
      this.prisma.product.findMany({
        where: {
          isActive: true,
          OR: [
            { name: { contains: term, mode: 'insensitive' } },
            { description: { contains: term, mode: 'insensitive' } },
          ],
        },
        select: {
          id: true,
          name: true,
          slug: true,
          price: true,
          image: true,
          category: { select: { name: true } },
        },
        take: 8,
      }),
      this.prisma.category.findMany({
        where: {
          isActive: true,
          name: { contains: term, mode: 'insensitive' },
        },
        select: {
          id: true,
          name: true,
          slug: true,
        },
        take: 4,
      }),
    ]);

    return {
      products,
      categories,
    };
  }

  async create(data: any) {
    const slug =
      data.slug ||
      (data.name
        ? data.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)+/g, '') +
          '-' +
          Date.now().toString(36)
        : `product-${Date.now()}`);

    const price = data.price ?? data.basePrice ?? 0;
    const discountPrice = data.discountPrice ?? data.salePrice ?? null;
    const stockCount =
      data.stockCount ?? (data.stockStatus === 'OUT_OF_STOCK' ? 0 : 10);
    const inStock = data.inStock ?? stockCount > 0;

    return this.prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description || data.name,
        price,
        discountPrice,
        image: data.image || null,
        sku: data.sku || null,
        stockCount,
        inStock,
        isActive: data.isActive ?? true,
        categoryId: data.categoryId,
        subCategoryId: data.subCategoryId || null,
        brandId: data.brandId || null,
      },
      include: {
        category: true,
        subCategory: true,
        brand: true,
      },
    });
  }

  async update(id: string, data: any) {
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.description !== undefined)
      updateData.description = data.description;
    if (data.price !== undefined || data.basePrice !== undefined) {
      updateData.price = data.price ?? data.basePrice;
    }
    if (data.discountPrice !== undefined || data.salePrice !== undefined) {
      updateData.discountPrice = data.discountPrice ?? data.salePrice;
    }
    if (data.image !== undefined) updateData.image = data.image;
    if (data.stockCount !== undefined) {
      updateData.stockCount = data.stockCount;
      updateData.inStock = data.stockCount > 0;
    }
    if (data.inStock !== undefined) updateData.inStock = data.inStock;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
    if (data.subCategoryId !== undefined)
      updateData.subCategoryId = data.subCategoryId || null;
    if (data.brandId !== undefined) updateData.brandId = data.brandId || null;
    if (data.sku !== undefined) updateData.sku = data.sku || null;

    return this.prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        subCategory: true,
        brand: true,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
