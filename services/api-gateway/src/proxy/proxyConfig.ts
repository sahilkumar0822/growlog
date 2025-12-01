import { createProxyMiddleware, Options } from 'http-proxy-middleware';
import { Logger } from '../utils/logger.js';

const logger = new Logger('ProxyConfig');

export interface ServiceDefinition {
  name: string;
  path: string;
  url: string;
  timeout?: number;
}

export const createServiceProxy = (service: ServiceDefinition) => {
  const { name, path, url, timeout = 10000 } = service;

  // Use the correct Options type from http-proxy-middleware
  const config: Options = {
    target: url,
    changeOrigin: true,
    pathRewrite: {
      [`^${path}`]: ''
    },
    timeout,
    proxyTimeout: timeout,
    
    on: {
      proxyReq: (proxyReq, req, res) => {
        console.log("=== PROXY REQ TRIGGERED ===");
        console.log("req.user in proxy ---->", (req as any).user);

        // Forward user information to backend services
        if ((req as any).user) {
          proxyReq.setHeader('x-user-id', (req as any).user.userId);
          proxyReq.setHeader('x-user-email', (req as any).user.email);
          proxyReq.setHeader('x-user-username', (req as any).user.username);
          
          console.log("Headers set:", {
            'x-user-id': proxyReq.getHeader('x-user-id'),
            'x-user-email': proxyReq.getHeader('x-user-email'),
            'x-user-username': proxyReq.getHeader('x-user-username')
          });
        }

        logger.debug(`Proxying request to -> ${name} Service, url: ${url}`, {
          method: req.method,
          originalUrl: (req as any).originalUrl,
          path: (req as any).path,
        });
      },
      
      proxyRes: (proxyRes, req, res) => {
        const requestId = (req as any).headers['x-request-id'];
        logger.info(`← ${req.method} ${(req as any).url} [${proxyRes.statusCode}]`, {
          requestId,
          statusCode: proxyRes.statusCode
        });
      },
      
      error: (err, req, res) => {
        logger.error(`Proxy error for ${name} service`, {
          error: (err as Error).message,
          service: url,
          path: (req as any).path,
          serviceName: name
        });
        (res as any).status(503).json({ error: 'Service temporarily unavailable' });
      }
    }
  };

  return createProxyMiddleware(config);
};