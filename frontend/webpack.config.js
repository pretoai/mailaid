const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const webpack = require('webpack');
require('dotenv').config();

// Load environment variables
const firebaseConfig = {
  FIREBASE_API_KEY: process.env.FIREBASE_API_KEY || process.env.REACT_APP_FIREBASE_API_KEY,
  FIREBASE_AUTH_DOMAIN: process.env.FIREBASE_AUTH_DOMAIN || process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || process.env.REACT_APP_FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET: process.env.FIREBASE_STORAGE_BUCKET || process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  FIREBASE_MESSAGING_SENDER_ID: process.env.FIREBASE_MESSAGING_SENDER_ID || process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_APP_ID: process.env.FIREBASE_APP_ID || process.env.REACT_APP_FIREBASE_APP_ID,
};

console.log('Firebase Environment Variables:', firebaseConfig);

module.exports = {
  entry: {
    popup: './src/popup.tsx',
    background: './src/background.ts',
    'content-scripts/gmail-integration': './src/content-scripts/gmail-integration.ts',
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
          },
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: [
          {
            loader: MiniCssExtractPlugin.loader,
          },
          'css-loader',
          {
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  require('postcss-preset-env')({
                    stage: 3,
                    features: {
                      'nesting-rules': true
                    }
                  })
                ]
              }
            }
          }
        ],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'assets/[name][ext]'
        }
      },
    ],
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/popup.html',
      filename: 'popup.html',
      chunks: ['popup'],
      inject: true,
    }),
    new MiniCssExtractPlugin({
      filename: (pathData) => {
        // For content scripts, maintain the same directory structure
        return pathData.chunk.name.includes('content-scripts/') 
          ? '[name].css'
          : 'styles/[name].css';
      }
    }),
    new CopyPlugin({
      patterns: [
        {
          from: 'public',
          to: '.',
          globOptions: {
            ignore: ['**/manifest.json'],
          },
        },
        {
          from: 'public/manifest.json',
          to: 'manifest.json',
          transform(content) {
            const manifest = JSON.parse(content.toString());
            return Buffer.from(JSON.stringify({
              ...manifest,
              version: process.env.npm_package_version || '1.0.0',
            }, null, 2));
          },
        },
      ],
    }),
    new webpack.DefinePlugin({
      'process.env': JSON.stringify({
        ...firebaseConfig,
        NODE_ENV: process.env.NODE_ENV || 'development'
      }),
    }),
  ],
  devtool: 'source-map',
  mode: 'development',
  optimization: {
    splitChunks: {
      chunks: (chunk) => !chunk.name?.includes('content-scripts'),
      cacheGroups: {
        vendors: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: (chunk) => !chunk.name?.includes('content-scripts'),
        },
      },
    },
  },
}; 