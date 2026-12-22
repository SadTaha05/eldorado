// Small helpers that keep the .docs.js files short.
const MEANINGS = {
  200: 'Success',
  201: 'Created',
  204: 'Success, no content',
  400: 'A field breaks a rule',
  401: 'Not logged in, or the token is no longer valid',
  403: 'Logged in, but not allowed',
  404: 'Does not exist',
  409: 'Does not fit the current state',
  429: 'Too many attempts',
}

const PRIVATE = [{ bearerAuth: [] }]

export function describe({ tag, summary, login = false, params = [], query = {}, body, codes = [200] }) {
  const operation = {
    tags: [tag],
    summary,
    parameters: [
      ...params.map((name) => ({ name, in: 'path', required: true, schema: { type: 'integer' } })),
      ...Object.entries(query).map(([name, type]) => ({ name, in: 'query', schema: { type } })),
    ],
    responses: Object.fromEntries(codes.map((code) => [code, { description: MEANINGS[code] }])),
  }
  if (login) operation.security = PRIVATE
  if (body) {
    operation.requestBody = {
      required: true,
      content: { 'application/json': { schema: { type: 'object' }, example: body } },
    }
  }
  return operation
}
