import plugins from './stylelint.mjs';

export function styleConfig(options = {}) {
  return {
    plugins, rules: {
      'gui3/no-raw-values': true,
      'gui3/known-token': [true, options],
      'gui3/deprecated-token': [true, { ...options, severity: 'warning' }],
      'gui3/root-scope': true
    }
  };
}
export default styleConfig();
