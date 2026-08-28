const JsonStorage = require('../utils/jsonStorage');

const categoryStorage = new JsonStorage('categories.json');
const productStorage = new JsonStorage('products.json');

const getCategories = async (req, res, next) => {
  try {
    const categories = await categoryStorage.getAll();
    const products = await productStorage.getAll();

    // Attach count of active products to each category
    const categoriesWithCount = categories.map(cat => ({
      ...cat,
      productCount: products.filter(p => p.categoryId === cat.id).length,
    }));

    res.json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categoriesWithCount,
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await categoryStorage.getById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const products = await productStorage.getAll();
    const productCount = products.filter(p => p.categoryId === category.id).length;

    res.json({
      success: true,
      message: 'Category retrieved successfully',
      data: {
        ...category,
        productCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const newCategory = await categoryStorage.create({
      name: name.trim(),
      slug,
      description: description ? description.trim() : '',
      image: image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: newCategory,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await categoryStorage.getById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const { name, description, image } = req.body;
    const slug = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : category.slug;

    const updated = await categoryStorage.update(id, {
      ...(name && { name: name.trim(), slug }),
      ...(description !== undefined && { description: description.trim() }),
      ...(image && { image }),
    });

    // If category name changed, update product categoryName in products.json
    if (name && name.trim() !== category.name) {
      const products = await productStorage.getAll();
      let hasChanges = false;
      const updatedProducts = products.map(p => {
        if (p.categoryId === id) {
          hasChanges = true;
          return { ...p, categoryName: name.trim() };
        }
        return p;
      });
      if (hasChanges) {
        await productStorage.saveAll(updatedProducts);
      }
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await categoryStorage.getById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    await categoryStorage.delete(id);

    res.json({
      success: true,
      message: 'Category deleted successfully',
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
