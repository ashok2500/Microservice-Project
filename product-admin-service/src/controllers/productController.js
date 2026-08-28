const JsonStorage = require('../utils/jsonStorage');

const productStorage = new JsonStorage('products.json');
const categoryStorage = new JsonStorage('categories.json');

const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      sort = 'newest',
      page = 1,
      limit = 12,
      featured,
    } = req.query;

    let products = await productStorage.getAll();

    // Search filter
    if (search) {
      const q = search.toLowerCase().trim();
      products = products.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(q))
      );
    }

    // Category filter (by id or slug)
    if (category && category !== 'all') {
      products = products.filter(
        p => p.categoryId === category || (p.categoryName && p.categoryName.toLowerCase().includes(category.toLowerCase()))
      );
    }

    // Brand filter
    if (brand && brand !== 'all') {
      const brandsList = brand.split(',').map(b => b.trim().toLowerCase());
      products = products.filter(p => p.brand && brandsList.includes(p.brand.toLowerCase()));
    }

    // Price range
    if (minPrice !== undefined && minPrice !== '') {
      products = products.filter(p => (p.discountPrice || p.price) >= Number(minPrice));
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      products = products.filter(p => (p.discountPrice || p.price) <= Number(maxPrice));
    }

    // Min rating
    if (minRating !== undefined && minRating !== '') {
      products = products.filter(p => (p.rating || 0) >= Number(minRating));
    }

    // In Stock only
    if (inStock === 'true' || inStock === true) {
      products = products.filter(p => (p.stock || 0) > 0);
    }

    // Featured / Deal filter
    if (featured === 'true' || featured === true) {
      products = products.filter(p => p.rating >= 4.7 || (p.discountPrice && p.price - p.discountPrice > 30));
    }

    // Available brands & price range for filter UI sidebar
    const allProducts = await productStorage.getAll();
    const availableBrands = [...new Set(allProducts.map(p => p.brand).filter(Boolean))].sort();
    const minCatalogPrice = Math.min(...allProducts.map(p => p.discountPrice || p.price));
    const maxCatalogPrice = Math.max(...allProducts.map(p => p.discountPrice || p.price));

    // Sorting
    switch (sort) {
      case 'price_asc':
      case 'price-low-high':
        products.sort((a, b) => (a.discountPrice || a.price) - (b.discountPrice || b.price));
        break;
      case 'price_desc':
      case 'price-high-low':
        products.sort((a, b) => (b.discountPrice || b.price) - (a.discountPrice || a.price));
        break;
      case 'rating':
        products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'popularity':
        products.sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
        break;
      case 'newest':
      default:
        products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
    }

    // Pagination
    const total = products.length;
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, parseInt(limit, 10));
    const totalPages = Math.ceil(total / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedProducts = products.slice(startIndex, startIndex + limitNum);

    res.json({
      success: true,
      message: 'Products retrieved successfully',
      data: {
        products: paginatedProducts,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1,
        },
        meta: {
          brands: availableBrands,
          minPrice: minCatalogPrice,
          maxPrice: maxCatalogPrice,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productStorage.getById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Fetch related products in the same category
    const allProducts = await productStorage.getAll();
    const relatedProducts = allProducts
      .filter(p => p.categoryId === product.categoryId && p.id !== product.id)
      .slice(0, 4);

    res.json({
      success: true,
      message: 'Product details retrieved',
      data: {
        ...product,
        relatedProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      categoryId,
      brand,
      image,
      stock = 0,
      rating = 4.5,
      reviewCount = 0,
    } = req.body;

    if (!name || !price || !categoryId) {
      return res.status(400).json({
        success: false,
        message: 'Product name, price, and category are required',
      });
    }

    const category = await categoryStorage.getById(categoryId);
    const categoryName = category ? category.name : 'General';

    const newProduct = await productStorage.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      categoryId,
      categoryName,
      brand: brand ? brand.trim() : 'Generic',
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      stock: Number(stock),
      rating: Number(rating),
      reviewCount: Number(reviewCount),
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productStorage.getById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const {
      name,
      description,
      price,
      discountPrice,
      categoryId,
      brand,
      image,
      stock,
      rating,
      reviewCount,
    } = req.body;

    let categoryName = product.categoryName;
    if (categoryId && categoryId !== product.categoryId) {
      const cat = await categoryStorage.getById(categoryId);
      if (cat) categoryName = cat.name;
    }

    const updates = {
      ...(name && { name: name.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(price !== undefined && { price: Number(price) }),
      ...(discountPrice !== undefined && { discountPrice: discountPrice === null || discountPrice === '' ? null : Number(discountPrice) }),
      ...(categoryId && { categoryId, categoryName }),
      ...(brand !== undefined && { brand: brand.trim() }),
      ...(image && { image }),
      ...(stock !== undefined && { stock: Number(stock) }),
      ...(rating !== undefined && { rating: Number(rating) }),
      ...(reviewCount !== undefined && { reviewCount: Number(reviewCount) }),
    };

    const updated = await productStorage.update(id, updates);

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productStorage.getById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    await productStorage.delete(id);

    res.json({
      success: true,
      message: 'Product deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

const updateStock = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stock, decrement, increment } = req.body;

    const product = await productStorage.getById(id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    let newStock = product.stock;
    if (stock !== undefined) {
      newStock = Math.max(0, Number(stock));
    } else if (decrement !== undefined) {
      newStock = Math.max(0, product.stock - Number(decrement));
    } else if (increment !== undefined) {
      newStock = product.stock + Number(increment);
    }

    const updated = await productStorage.update(id, { stock: newStock });

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateStock,
};
