const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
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
    'content-scripts/gmail-integration': './src/content-scripts/gmail-integration.ts',
    'background': './src/background.ts',
    'popup': './src/popup.tsx'
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    clean: true
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/
      },
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, 'css-loader']
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg)$/,
        type: 'asset/resource'
      }
    ]
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
    alias: {
      '@': path.resolve(__dirname, './'),
      'react': path.resolve('./node_modules/react')
    }
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: 'styles/[name].css'
    }),
    new HtmlWebpackPlugin({
      template: './public/popup.html',
      filename: 'popup.html',
      chunks: ['popup']
    }),
    new CopyPlugin({
      patterns: [
        { 
          from: 'public',
          to: '.',
          globOptions: {
            ignore: ['**/README.md']
          }
        },
        {
          from: 'src/styles/content.css',
          to: 'styles/content.css'
        },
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
        { from: 'public/icons', to: 'icons' }
      ]
    }),
    new DefinePlugin(stringifyConfig(firebaseEnv))
  ],
  devtool: process.env.NODE_ENV === 'development' ? 'source-map' : false,
  optimization: {
    minimize: false
  }
}; 