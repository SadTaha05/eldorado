// Safe HTTP headers (Helmet). They tell the browser what this website may do.
export const securityHeaders = {
  // During development the frontend has another address, so it needs access to the pictures.
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      // blob: shows a chosen photo before the upload
      'img-src': ["'self'", 'data:', 'blob:'],
      // ws: is the live connection
      'connect-src': ["'self'", 'ws:', 'wss:'],
      // The defence and a local network use plain HTTP, so the browser must not force HTTPS.
      // The hosting service in the cloud adds HTTPS.
      'upgrade-insecure-requests': null,
    },
  },
}
