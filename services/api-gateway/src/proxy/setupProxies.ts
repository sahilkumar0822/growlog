import { Application } from 'express';
import { createServiceProxy, ServiceDefinition } from './proxyConfig.js';
import { Logger } from '../utils/logger.js';

const logger = new Logger('ProxySetup');


// Service configuration with validation
const services: ServiceDefinition[] = [
  {
    name: 'auth',
    path: '/api/auth',
    url: process.env.AUTH_SERVICE_URL!,
    timeout: 30000
  },
  {
    name: 'tasks',
    path: '/api/tasks',
    url: process.env.TASKS_SERVICE_URL!,
    timeout: 10000
  },
  {
    name: 'proof',
    path: '/api/proof',
    url: process.env.PROOF_SERVICE_URL!,
    timeout: 15000
  },
  {
    name: 'notes',
    path: '/api/notes',
    url: process.env.NOTES_SERVICE_URL!,
    timeout: 10000
  },
  {
    name: 'public',
    path: '/api/public',
    url: process.env.PUBLIC_SERVICE_URL!,
    timeout: 10000
  }
];

export const setupProxies = (app: Application) => {
  logger.info('Setting up service proxies');

  services.forEach(service => {
    // Validate service URL
    if (!service.url) {
      const error = `Service URL not configured for ${service.name} (${service.path})`;
      logger.error(error);
      throw new Error(error);
    }

    // Validate URL format
    try {
      new URL(service.url);
    } catch (error) {
      const errorMsg = `Invalid URL for ${service.name}: ${service.url}`;
      logger.error(errorMsg);
      throw new Error(errorMsg);
    }

    // Create and register proxy middleware
    const proxyMiddleware = createServiceProxy(service);
    app.use(service.path, proxyMiddleware);
    
    logger.info(`Proxy configured: ${service.path} → ${service.url}`, {
      service: service.name,
      timeout: service.timeout
    });
  });

  logger.info(`All ${services.length} service proxies configured successfully`);
};