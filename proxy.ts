import {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
} from "@/lib/convexAuth";

const publicPaths = new Set([
  "/",
  "/welcome",
  "/role",
  "/student-auth",
  "/tutor-auth",
  "/signup",
  "/signin",
]);

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  const authed = await isAuthenticated();
  const isPublic = publicPaths.has(path);
  const needsAuth =
    path.startsWith("/student") ||
    path.startsWith("/tutor") ||
    path.startsWith("/onboarding") ||
    path.startsWith("/settings");
  if (!isPublic && needsAuth && !authed) {
    return nextjsProxyRedirect(request, "/welcome");
  }
});

export const config = {
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico).*)"],
};
