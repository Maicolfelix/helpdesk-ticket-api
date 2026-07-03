const { sendError } = require("./http");

class Router {
  constructor() {
    this.routes = [];
  }

  add(method, pattern, handler) {
    this.routes.push({ method, pattern, handler });
  }

  async handle(req, res, context) {
    const matchesPath = [];

    for (const route of this.routes) {
      const params = matchRoute(route.pattern, context.pathname);

      if (!params) {
        continue;
      }

      matchesPath.push(route);

      if (route.method === req.method) {
        await route.handler(req, res, { ...context, params });
        return;
      }
    }

    if (matchesPath.length > 0) {
      sendError(res, 405, "Metodo no permitido para esta ruta.");
      return;
    }

    sendError(res, 404, "Ruta no encontrada.");
  }
}

function matchRoute(pattern, pathname) {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};

  for (let index = 0; index < patternParts.length; index += 1) {
    const patternPart = patternParts[index];
    const pathPart = pathParts[index];

    if (patternPart.startsWith(":")) {
      params[patternPart.slice(1)] = decodeURIComponent(pathPart);
      continue;
    }

    if (patternPart !== pathPart) {
      return null;
    }
  }

  return params;
}

module.exports = {
  Router,
  matchRoute
};
