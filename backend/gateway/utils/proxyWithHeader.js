import proxy from 'express-http-proxy';

export const proxyWithHeader = (serviceUrl, options = {}) => {
  const { maxRetries = 1, retryDelayMs = 1500, timeout = 15000 } = options;

  return (req, res, next) => {
    let attempt = 0;

    const tryProxy = () => {
      attempt++;

      proxy(serviceUrl, {
        timeout,
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
          if (srcReq.user) {
            proxyReqOpts.headers['x-user-id'] = srcReq.user.userId;
          }
          return proxyReqOpts;
        },
        proxyErrorHandler: (err, res, next) => {
          if (attempt <= maxRetries) {
            console.warn(
              `Proxy attempt ${attempt} to ${serviceUrl} failed (${err.code || err.message}), retrying in ${retryDelayMs}ms...`,
            );
            setTimeout(tryProxy, retryDelayMs);
          } else {
            console.error(
              `Proxy to ${serviceUrl} failed after ${attempt} attempts:`,
              err.message,
            );
            next(err);
          }
        },
      })(req, res, next);
    };

    tryProxy();
  };
};
