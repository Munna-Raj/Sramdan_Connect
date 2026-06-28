import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../utils/errorHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeCategoryPayload = ({ name, description }) => {
  const normalizedName = name?.trim();

  if (!normalizedName) {
    throw new AppError('Category name is required', 400);
  }

  return {
    name: normalizedName,
    description: description?.trim() || '',
  };
};

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const payload = normalizeCategoryPayload(req.body);
  const existingCategory = await Category.findOne({
    name: { $regex: `^${escapeRegex(payload.name)}$`, $options: 'i' },
  });

  if (existingCategory) {
    existingCategory.description = payload.description;
    existingCategory.isActive = true;
    await existingCategory.save();

    return res.status(200).json({
      success: true,
      category: existingCategory,
      message: 'Category is ready to use',
    });
  }

  const category = await Category.create(payload);
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const payload = normalizeCategoryPayload(req.body);
  const duplicateCategory = await Category.findOne({
    _id: { $ne: req.params.id },
    name: { $regex: `^${escapeRegex(payload.name)}$`, $options: 'i' },
  });

  if (duplicateCategory) {
    throw new AppError('Category name already exists', 400);
  }

  const category = await Category.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  category.isActive = false;
  await category.save();
  res.json({ success: true, message: 'Category deactivated' });
});
