const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Force CJS avant ESM pour firebase/* afin d'éviter les conflits de registre
// firebase/auth (ESM) crée deux instances séparées de @firebase/app
config.resolver.resolverMainFields = ['react-native', 'main', 'browser'];

module.exports = config;
