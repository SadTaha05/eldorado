// Every successful answer has the same shape: { code, message, data }.
export function ok(res, data = null, message = 'ok') {
  return res.status(200).json({ code: 0, message, data })
}

export function created(res, data, message = 'created') {
  return res.status(201).json({ code: 0, message, data })
}

export function noContent(res) {
  return res.status(204).end()
}
