import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.js");

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["react-quill-new"],
};

export default withNextIntl(nextConfig);
