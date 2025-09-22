/**
 * Updated crypto data service that uses backend API
 * Version 2.0 - With backend integration
 */
import { cryptoAPI } from "./backendAPI";
import { DEFAULT_SYMBOL, VIEW_TYPES } from "../constants";

class CryptoDataService {
  constructor() {
    this.cache = new Map();
    this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    console.log("CryptoDataService initialized with backend integration");
  }

  /**
   * Get cached data if available and not expired
   */
  getCachedData(key) {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  /**
   * Set data in cache
   */
  setCachedData(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Get market data for a specific symbol
   */
  async getMarketData(
    symbol = DEFAULT_SYMBOL,
    interval = "1d",
    limit = 100,
    startTime = null,
    endTime = null
  ) {
    try {
      const cacheKey = `market_${symbol}_${interval}_${limit}_${startTime}_${endTime}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await cryptoAPI.getMarketData(symbol, {
        interval,
        limit,
        startTime,
        endTime,
      });

      if (response.success) {
        this.setCachedData(cacheKey, response.data);
        return response.data;
      } else {
        throw new Error(response.message || "Failed to fetch market data");
      }
    } catch (error) {
      console.error("Market data fetch error:", error);
      throw error;
    }
  }

  /**
   * Get 24hr ticker data
   */
  async getTicker24hr(symbol = null) {
    try {
      const cacheKey = `ticker_${symbol || "all"}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await cryptoAPI.getTicker24hr(symbol);

      if (response.success) {
        this.setCachedData(cacheKey, response.data);
        return response.data;
      } else {
        throw new Error(response.message || "Failed to fetch ticker data");
      }
    } catch (error) {
      console.error("Ticker data fetch error:", error);
      throw error;
    }
  }

  /**
   * Get 24hr ticker data (alias for backward compatibility)
   */
  async get24hrTicker(symbol = null) {
    return this.getTicker24hr(symbol);
  }

  /**
   * Get calendar data for the Interactive Calendar component
   * This is a wrapper around getMarketData with specific formatting
   */
  async getCalendarData(
    symbol = DEFAULT_SYMBOL,
    viewType = VIEW_TYPES.DAILY,
    days = 30
  ) {
    try {
      console.log("getCalendarData called with:", { symbol, viewType, days });

      // Calculate the limit based on view type and days
      let limit = days;
      let interval = "1d";

      if (viewType === VIEW_TYPES.MONTHLY) {
        limit = Math.min(days, 365);
        interval = "1d";
      } else if (viewType === VIEW_TYPES.WEEKLY) {
        limit = Math.min(days, 90);
        interval = "1d";
      } else {
        limit = Math.min(days, 30);
        interval = "1d";
      }

      const marketData = await this.getMarketData(symbol, interval, limit);
      console.log("marketData received:", marketData?.length, "items");
      return this.transformDataForCalendar(marketData, viewType);
    } catch (error) {
      console.error("Calendar data fetch error:", error);
      throw error;
    }
  }

  /**
   * Get current prices for multiple symbols
   */
  async getCurrentPrices(symbols) {
    try {
      const cacheKey = `prices_${symbols.join("_")}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await cryptoAPI.getCurrentPrices(symbols);

      if (response.success) {
        this.setCachedData(cacheKey, response.data);
        return response.data;
      } else {
        throw new Error(response.message || "Failed to fetch current prices");
      }
    } catch (error) {
      console.error("Current prices fetch error:", error);
      throw error;
    }
  }

  /**
   * Get available symbols
   */
  async getAvailableSymbols() {
    try {
      const cacheKey = "available_symbols";
      const cached = this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await cryptoAPI.getAvailableSymbols();

      if (response.success) {
        this.setCachedData(cacheKey, response.data);
        return response.data;
      } else {
        throw new Error(
          response.message || "Failed to fetch available symbols"
        );
      }
    } catch (error) {
      console.error("Available symbols fetch error:", error);
      throw error;
    }
  }

  /**
   * Get user's favorite symbols (authenticated)
   */
  async getFavorites() {
    try {
      const response = await cryptoAPI.getFavorites();

      if (response.success) {
        return response.data;
      } else {
        throw new Error(response.message || "Failed to fetch favorites");
      }
    } catch (error) {
      console.error("Favorites fetch error:", error);
      throw error;
    }
  }

  /**
   * Get exchange information
   */
  async getExchangeInfo() {
    try {
      const cacheKey = "exchange_info";
      const cached = this.getCachedData(cacheKey);
      if (cached) {
        return cached;
      }

      const response = await cryptoAPI.getExchangeInfo();

      if (response.success) {
        this.setCachedData(cacheKey, response.data);
        return response.data;
      } else {
        throw new Error(response.message || "Failed to fetch exchange info");
      }
    } catch (error) {
      console.error("Exchange info fetch error:", error);
      throw error;
    }
  }

  /**
   * Transform data to match the expected format for the calendar
   */
  transformDataForCalendar(data, viewType = VIEW_TYPES.DAILY) {
    if (!data || !Array.isArray(data)) {
      return [];
    }

    return data.map((item, index) => ({
      ...item,
      id: `${item.date || item.timestamp}_${index}`,
      formattedDate:
        item.date || new Date(item.timestamp).toISOString().split("T")[0],
      intensity: this.calculateIntensity(item),
      trend: this.calculateTrend(item, index, data),
    }));
  }

  /**
   * Calculate intensity for heat map visualization
   */
  calculateIntensity(item) {
    if (!item.volatility) return 0;

    // Normalize volatility to 0-1 scale
    const maxVolatility = 10; // Assume max 10% volatility
    return Math.min(item.volatility / maxVolatility, 1);
  }

  /**
   * Calculate trend direction
   */
  calculateTrend(item, index, data) {
    if (index === 0 || !data[index - 1]) return "neutral";

    const currentPrice = item.close || item.price;
    const previousPrice = data[index - 1].close || data[index - 1].price;

    if (currentPrice > previousPrice) return "up";
    if (currentPrice < previousPrice) return "down";
    return "neutral";
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  getCacheSize() {
    return this.cache.size;
  }
}

const cryptoDataServiceInstance = new CryptoDataService();
console.log(
  "CryptoDataService methods:",
  Object.getOwnPropertyNames(Object.getPrototypeOf(cryptoDataServiceInstance))
);
export default cryptoDataServiceInstance;
