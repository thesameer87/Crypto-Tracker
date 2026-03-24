import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BACKEND_URL;

export const walletApi = {
  createWallet: async () => {
    try {
      const response = await axios.post(`${BASE_URL}/create-wallet`, {}, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 10000
      });

      if (!response.data || !response.data.wallet) {
        throw new Error('Invalid wallet data received from server');
      }

      return {
        status: response.data.status,
        message: response.data.message,
        wallet: {
          address: response.data.wallet.address,
          private_key: response.data.wallet.private_key,
          usd_balance: {
            balance_eth: response.data.wallet.initial_balance_eth || 0,
            balance_usd: response.data.wallet.initial_balance_eth * 2000
          }
        }
      };
    } catch (error) {
      console.error('Wallet creation error:', error);
      if (error.response) {
        throw new Error(error.response.data?.message || `Server error: ${error.response.status}`);
      } else if (error.request) {
        throw new Error('No response from server. Please check if the server is running.');
      } else {
        throw new Error(error.message || 'Failed to create wallet');
      }
    }
  },

  getWalletDetails: async (walletAddress) => {
    try {
      const response = await axios.get(`${BASE_URL}/wallet/${walletAddress}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch wallet details');
    }
  },

  executeTrade: async (tradeData) => {
    try {
      const response = await axios.post(`${BASE_URL}/trade`, tradeData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Trade execution error:', error);
      throw new Error(error.response?.data?.message || 'Failed to execute trade');
    }
  },

  getAllWallets: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/wallets`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch wallets');
    }
  },

  getTransactionHistory: async (walletAddress) => {
    try {
      const response = await axios.get(`${BASE_URL}/transactions/${walletAddress}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch transaction history');
    }
  },

  deleteWallet: async (walletAddress, privateKey) => {
    if (!privateKey) {
      throw new Error('Private key is required for wallet deletion');
    }

    try {
      const response = await axios.delete(
        `${BASE_URL}/wallet/${walletAddress}`,
        {
          params: {
            private_key: privateKey
          }
        }
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete wallet');
    }
  }
};

export const tradeHelpers = {
  buyOrder: async (walletAddress, privateKey, coinSymbol, amountUsd) => {
    return walletApi.executeTrade({
      wallet_address: walletAddress,
      private_key: privateKey,
      coin_symbol: coinSymbol,
      amount_usd: amountUsd,
      transaction_type: 'buy'
    });
  },

  sellOrder: async (walletAddress, privateKey, coinSymbol, amountUsd) => {
    return walletApi.executeTrade({
      wallet_address: walletAddress,
      private_key: privateKey,
      coin_symbol: coinSymbol,
      amount_usd: amountUsd,
      transaction_type: 'sell'
    });
  }
};

export const WalletTypes = {
  TRANSACTION_TYPES: {
    BUY: 'buy',
    SELL: 'sell'
  }
};