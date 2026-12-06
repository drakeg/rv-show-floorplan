const handler = require('../server/handler.cjs');
module.exports = (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/handler' && url.searchParams.has('route')) {
    req.url = '/api/v1/' + url.searchParams.get('route');
  }
  return handler(req, res);
};
