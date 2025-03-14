const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { DefinePlugin } = require('webpack');
require('dotenv').config();

// Create a function to stringify environment variables
const stringifyConfig = (config) => {
  const processEnv = {};
  for (const [key, value] of Object.entries(config)) {
    processEnv[`process.env.${key}`] = JSON.stringify(value);
  }
  return processEnv;
};

// Firebase environment variables
const firebaseEnv = {
  FIREBASE_API_KEY: process.env.FIREBASE_API_KEY || process.env.REACT_APP_FIREBASE_API_KEY,
  FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN || process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || process.env.REACT_APP_FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID || process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID: process.env.FIREBASE_APP_ID || process.env.REACT_APP_FIREBASE_APP_ID
};

// Log environment variables for debugging (remove in production)
console.log('Firebase Environment Variables:', firebaseEnv);

module.exports = {
  mode: process.env.NODE_ENV || 'development',
  entry: {
    popup: './src/popup.tsx',
    background: './src/background.ts',
    'content-scripts/gmail-integration': './src/content-scripts/gmail-integration.ts'
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    clean: true
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              transpileOnly: true,
              compilerOptions: {
                jsx: 'react-jsx'
              }
            }
          }
        ],
        exclude: /node_modules/
      },
      {
        test: /\.css$/,
        use: [
          'style-loader',
          {
            loader: 'css-loader',
            options: {
              importLoaders: 1
            }
          },
          'postcss-loader'
        ]
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg)$/,
        type: 'asset/resource'
      }
    ]
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, './'),
      'react': path.resolve('./node_modules/react')
    }
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './public/popup.html',
      filename: 'popup.html',
      chunks: ['popup']
    }),
    new CopyPlugin({
      patterns: [
        { 
          from: 'manifest.json',
          transform(content) {
            return Buffer.from(
              JSON.stringify({
                ...JSON.parse(content.toString()),
                version: process.env.npm_package_version
              })
            )
          }
        },
        { from: 'public/icons', to: 'icons' },
        { from: 'styles/content.css', to: 'styles' }
      ]
    }),
    new DefinePlugin(stringifyConfig(firebaseEnv))
  ],
  devtool: process.env.NODE_ENV === 'development' ? 'source-map' : false,
  optimization: {
    splitChunks: {
      chunks: 'all',
      name: (module, chunks, cacheGroupKey) => {
        const allChunksNames = chunks.map((chunk) => chunk.name).join('~');
        return `vendors-${allChunksNames}`;
      }
    }
  }
}; 