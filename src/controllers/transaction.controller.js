const TransactionService = require('../services/transaction.service');
const redisClient = require('../database/redis');

class TransactionController {
  static async createTransaction(req, res, next) {
    try {
      const { user_id, item_id, quantity, description } = req.body;
      const transaction = await TransactionService.createTransaction({ user_id, item_id, quantity, description });
      
      const totalTransaksi = transaction.total || transaction.total_price || 0; 
      
      const streamMessageId = await redisClient.xAdd('transaction-logs', '*', {
        userId: String(user_id),
        itemId: String(item_id),
        total: String(totalTransaksi)
      });

      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        payload: transaction,
        streamMessageId: streamMessageId 
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransactionById(req, res, next) {
    try {
      const { id } = req.params;
      const transaction = await TransactionService.getTransactionById(id);
      res.status(200).json({
        success: true,
        message: 'Transaction retrieved successfully',
        payload: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  static async payTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const result = await TransactionService.payTransaction(id, userId);
      res.status(200).json({
        success: true,
        message: 'Payment successful',
        payload: {
          transaction_id: result.transactionId,
          new_balance: result.newBalance,
          status: 'paid',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await TransactionService.deleteTransaction(id);
      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully',
        payload: null,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllTransactions(req, res, next) {
    try {
      const userId = req.user.userId || req.user.id || req.user.user_id;
      const transactions = await TransactionService.getAllTransactions(userId);
      
      res.status(200).json({
        success: true,
        message: 'Transactions retrieved successfully',
        payload: transactions,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TransactionController;