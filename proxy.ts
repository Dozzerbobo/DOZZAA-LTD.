export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/dashboard/:path*", "/campaigns/:path*", "/analytics/:path*", "/budget/:path*", "/social/:path*", "/ai-tools/:path*", "/geo/:path*", "/settings/:path*"],
};
