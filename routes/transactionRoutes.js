const express = require('express');
const router = express.Router();
const {
  getTransactions,
  createTransaction,
  getTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
  createTransactionSchema,
  updateTransactionSchema,
  getTransactionSchema,
  deleteTransactionSchema,
} = require('../controllers/transactionController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validator');

router.use(authenticate);

router.get('/stats/summary', getSummary);

router
  .route('/')
  .get(getTransactions)
  .post(validate(createTransactionSchema), createTransaction);

router
  .route('/:id')
  .get(validate(getTransactionSchema), getTransaction)
  .put(validate(updateTransactionSchema), updateTransaction)
  .delete(validate(deleteTransactionSchema), deleteTransaction);

module.exports = router;

