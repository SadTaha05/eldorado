// Texts for the reasons and the status of a report
export const REPORT_REASONS = {
  FAKE: 'Fake or wrong description',
  PROHIBITED: 'Not allowed on El Dorado',
  SCAM: 'Attempt to cheat',
  ABUSE: 'Insulting or rude behaviour',
  NOT_ENGLISH: 'Text is not in English',
  OTHER: 'Something else',
}

export const REPORT_STATUS = {
  OPEN: { label: 'Open', type: 'warning' },
  IN_REVIEW: { label: 'In review', type: 'primary' },
  RESOLVED: { label: 'Action taken', type: 'success' },
  DISMISSED: { label: 'Closed without action', type: 'info' },
}
