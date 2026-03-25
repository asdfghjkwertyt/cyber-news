/**
 * Load test processor functions for Artillery
 * Provides helper functions for parameterizing load test scenarios
 */

module.exports = {
  // Randomly select a category for testing
  randomCategory(context, ee, next) {
    const categories = ['tech', 'cybersecurity', 'all'];
    const randomIndex = Math.floor(Math.random() * categories.length);
    context.vars.category = categories[randomIndex];
    console.log(`Selected category: ${context.vars.category}`);
    next();
  },

  // Generate random search terms for testing
  randomSearchTerm(context, ee, next) {
    const searchTerms = [
      'artificial intelligence',
      'cybersecurity',
      'data breach',
      'machine learning',
      'cloud computing',
      'blockchain',
      'quantum computing',
      'zero trust',
      'ransomware',
      'api security'
    ];
    const randomIndex = Math.floor(Math.random() * searchTerms.length);
    context.vars.searchTerm = searchTerms[randomIndex];
    next();
  },

  // Simulate user think time variation
  randomThinkTime(context, ee, next) {
    const thinkTime = Math.random() * 10000; // 0-10 seconds
    context.vars.thinkTime = thinkTime;
    next();
  },

  // Track performance metrics
  captureMetrics(context, ee, next) {
    const timestamp = new Date().toISOString();
    const requestId = context.vars.requestId || 'unknown';
    console.log(`[${timestamp}] Request ID: ${requestId}, Status: ${context.vars.$statusCode}`);
    next();
  },

  // Setup test context
  setupContext(context, ee, next) {
    context.vars.testStartTime = Date.now();
    context.vars.userId = Math.random().toString(36).substring(7);
    context.vars.sessionId = Math.random().toString(36).substring(7);
    next();
  },

  // Validate response performance
  validateResponseTime(context, ee, next) {
    const responseTime = context.vars.$responseTime || 0;
    const threshold = 5000; // 5 seconds

    if (responseTime > threshold) {
      console.warn(`⚠️  Slow response: ${responseTime}ms (threshold: ${threshold}ms)`);
    } else {
      console.log(`✓ Response time acceptable: ${responseTime}ms`);
    }
    next();
  },

  // Log error details
  logError(context, ee, next) {
    const statusCode = context.vars.$statusCode;
    if (statusCode >= 400) {
      console.error(`❌ Error ${statusCode} - Request to ${context.vars.$url}`);
      console.error(`   Response: ${JSON.stringify(context.vars.$responseBody)}`);
    }
    next();
  }
};
