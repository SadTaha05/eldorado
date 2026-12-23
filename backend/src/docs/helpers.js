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
  413: 'The file is too large',
  415: 'The file is not a JPEG or PNG picture',
  429: 'Too many attempts',
}

const PRIVATE = [{ bearerAuth: [] }]

export function describe({ tag, summary, login = false, params = [], query = {}, body, files, codes = [200] }) {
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
  if (files) operation.requestBody = describeForm(body, files)
  return operation
}

// A form with text fields and one or more pictures
function describeForm(body = {}, fileField) {
  const texts = Object.entries(body).map(([name, example]) => [name, { type: typeof example, example }])
  const pictures = { type: 'array', items: { type: 'string', format: 'binary' } }
  return {
    required: true,
    content: {
      'multipart/form-data': {
        schema: { type: 'object', properties: { ...Object.fromEntries(texts), [fileField]: pictures } },
      },
    },
  }
}
