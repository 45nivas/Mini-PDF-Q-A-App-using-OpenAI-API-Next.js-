/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Fix for pdf-parse requiring fs module
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        stream: false,
        crypto: false
      };
    }

    // Handle pdf files that might be imported by pdf-parse
    config.module.rules.push({
      test: /\.pdf$/,
      type: 'asset/resource'
    });

    return config;
  },
  serverExternalPackages: ['pdf-parse']
};

export default nextConfig;
