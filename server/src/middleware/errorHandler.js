import { ApiError } from '../utils/http.js';

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Route introuvable : ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: { message: err.message, details: err.details ?? null },
    });
  }

  if (err.name === 'ValidationError') {
    const details = Object.fromEntries(
      Object.entries(err.errors).map(([field, issue]) => [field, issue.message])
    );
    return res.status(422).json({
      error: { message: 'Certains champs sont invalides.', details },
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: { message: 'Identifiant invalide.', details: null },
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? 'valeur';
    const labels = { inventoryCode: "Ce code d'inventaire est déjà utilisé." };
    return res.status(409).json({
      error: {
        message: labels[field] ?? `Un enregistrement utilise déjà cette ${field}.`,
        details: { [field]: labels[field] ?? 'Valeur déjà utilisée.' },
      },
    });
  }

  console.error('[api] unexpected error:', err);
  return res.status(500).json({
    error: { message: 'Une erreur interne est survenue. Merci de réessayer.', details: null },
  });
}
