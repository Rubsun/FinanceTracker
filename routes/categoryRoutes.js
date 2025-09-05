const express = require('express');
const router = express.Router();
const {
  getCategories,
  createCategory,
  getCategory,
  updateCategory,
  deleteCategory,
  createCategorySchema,
  updateCategorySchema,
  getCategorySchema,
  deleteCategorySchema,
} = require('../controllers/categoryController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validator');

router.use(authenticate);

router
  .route('/')
  .get(getCategories)
  .post(validate(createCategorySchema), createCategory);

router
  .route('/:id')
  .get(validate(getCategorySchema), getCategory)
  .put(validate(updateCategorySchema), updateCategory)
  .delete(validate(deleteCategorySchema), deleteCategory);

module.exports = router;

