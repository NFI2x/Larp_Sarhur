import {
  convexAuthNextjsProxy,
  nextjsProxyRedirect,
} from "@/lib/convexAuth";

const publicPaths = new Set([
  "/",
  "/welcome",
  "/role",
  "/student-auth",
  "/signup",
  "/signin",
  "/tutor",
]);

export default convexAuthNextjsProxy(async (request, { isAuthenticated }) => {
  const path = request.nextUrl.pathname;
  if (path.startsWith("/tutor")) {
    return;
  }
  const authed = await isAuthenticated();
  const isPublic = publicPaths.has(path);
  if (!isPublic && path.startsWith("/student") && !authed) {
    return nextjsProxyRedirect(request, "/welcome");
  }
  if (!isPublic && path.startsWith("/settings") && !authed) {
    return nextjsProxyRedirect(request, "/welcome");
  }
});

export const config = {
  matcher: ["/((?!auth(?:/|$)|_next/static|_next/image|favicon.ico).*)"],
};
