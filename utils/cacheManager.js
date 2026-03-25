/**
 * Advanced Caching Layer with Memory Management
 * Supports in-memory caching with TTL and automatic cleanup
 */

class CacheManager {
  constructor(defaultTTL = 10 * 60 * 1000) { // 10 minutes default
    this.cache = new Map();
    this.timestamps = new Map();
    this.ttl = defaultTTL;
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      deletes: 0,
    };

    // Cleanup old entries every 5 minutes
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Get value from cache
   */
  get(key) {
    if (!this.cache.has(key)) {
      this.stats.misses++;
      return null;
    }

    const timestamp = this.timestamps.get(key);
    const now = Date.now();

    // Check if expired
    if (now - timestamp > this.ttl) {
      this.cache.delete(key);
      this.timestamps.delete(key);
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    return this.cache.get(key);
  }

  /**
   * Set value in cache
   */
  set(key, value, ttl = this.ttl) {
    this.cache.set(key, value);
    this.timestamps.set(key, Date.now());
    this.stats.sets++;

    // Auto-expire after TTL
    if (ttl && ttl !== this.ttl) {
      setTimeout(() => this.delete(key), ttl);
    }
  }

  /**
   * Delete from cache
   */
  delete(key) {
    this.cache.delete(key);
    this.timestamps.delete(key);
    this.stats.deletes++;
  }

  /**
   * Clear entire cache
   */
  clear() {
    this.cache.clear();
    this.timestamps.clear();
  }

  /**
   * Cleanup expired entries
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, timestamp] of this.timestamps.entries()) {
      if (now - timestamp > this.ttl) {
        this.cache.delete(key);
        this.timestamps.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`Cache cleanup: removed ${cleaned} expired entries`);
    }
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const hitRate = this.stats.hits + this.stats.misses > 0
      ? (this.stats.hits / (this.stats.hits + this.stats.misses) * 100).toFixed(2)
      : 0;

    return {
      ...this.stats,
      size: this.cache.size,
      hitRate: `${hitRate}%`,
    };
  }

  /**
   * Destroy cache manager and clear intervals
   */
  destroy() {
    clearInterval(this.cleanupInterval);
    this.clear();
  }
}

module.exports = CacheManager;