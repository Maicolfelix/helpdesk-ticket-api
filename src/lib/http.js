const DEFAULT_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "X-Content-Type-Options": "nosniff"
};

function sendJson(res, statusCode, payload, headers = {}) {
  const body = statusCode === 204 ? "" : JSON.stringify(payload, null, 2);

  res.writeHead(statusCode, {
    ...DEFAULT_HEADERS,
    ...headers,
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function sendError(res, statusCode, message, details = undefined) {
  const payload = {
    error: {
      message
    }
  };

  if (details) {
    payload.error.details = details;
  }

  sendJson(res, statusCode, payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        reject(new Error("El cuerpo de la peticion supera el limite permitido."));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!body.trim()) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        const error = new Error("El cuerpo debe ser un JSON valido.");
        error.statusCode = 400;
        reject(error);
      }
    });

    req.on("error", () => {
      const error = new Error("No se pudo leer la peticion.");
      error.statusCode = 500;
      reject(error);
    });
  });
}

function getRequestUrl(req) {
  return new URL(req.url, `http://${req.headers.host || "localhost"}`);
}

module.exports = {
  sendJson,
  sendError,
  readJsonBody,
  getRequestUrl
};
