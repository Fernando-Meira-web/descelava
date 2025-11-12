const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configurações para resolver problemas de CORS e rede
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Configurações de proxy para desenvolvimento (se necessário)
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware, server) => {
    return (req, res, next) => {
      // Adicionar headers CORS para desenvolvimento
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-api-key');
      
      return middleware(req, res, next);
    };
  },
};

module.exports = config; 