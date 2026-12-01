// The docs' code colours: the terminal's navy and the logo's blues, a green for strings, no violet.
export default {
  name: 'stuntcam',
  type: 'dark',
  colors: { 'editor.background': '#0b1433', 'editor.foreground': '#dce3f8' },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#8f9bc0' } },
    { scope: ['string', 'string.quoted', 'markup.inline.raw'], settings: { foreground: '#7fd9a8' } },
    { scope: ['string.unquoted', 'string.unquoted.argument'], settings: { foreground: '#dce3f8' } },
    { scope: ['keyword', 'storage', 'storage.type', 'keyword.operator.logical', 'entity.name.tag'], settings: { foreground: '#8db8ff' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call', 'entity.name.command', 'support.function.builtin'], settings: { foreground: '#ffffff' } },
    { scope: ['variable', 'variable.other', 'variable.parameter', 'support.variable'], settings: { foreground: '#f5c96b' } },
    { scope: ['constant', 'constant.numeric', 'constant.language', 'support.constant'], settings: { foreground: '#f5c96b' } },
    { scope: ['entity.name.type', 'support.type', 'support.class', 'entity.other.attribute-name'], settings: { foreground: '#8db8ff' } },
    { scope: ['punctuation', 'meta.brace', 'keyword.operator'], settings: { foreground: '#b6c0de' } },
  ],
};
