export interface ExtensionItem {
  id: string;
  name: string;
  publisher: string;
  description: string;
  installs: string;
  rating: string;
  installed: boolean;
}

export const EXT_LIST: ExtensionItem[] = [
  { id: 'ext-gh', name: 'GitHub Repositories', publisher: 'GitHub', description: 'Remotely browse and edit any GitHub repository in vscode.dev', installs: '9.4M', rating: '4.8', installed: true },
  { id: 'ext-copilot', name: 'GitHub Copilot Chat', publisher: 'GitHub', description: 'AI chat composer, context attachments, and agent sessions', installs: '28.1M', rating: '4.7', installed: true },
  { id: 'ext-pr', name: 'GitHub Pull Requests', publisher: 'GitHub', description: 'Pull request review comments and branch workflows', installs: '15.8M', rating: '4.7', installed: true },
  { id: 'ext-prettier', name: 'Prettier - Code formatter', publisher: 'Prettier', description: 'Web-enabled formatter for TypeScript, CSS, and JSON', installs: '51.2M', rating: '4.6', installed: true },
  { id: 'ext-eslint', name: 'ESLint', publisher: 'Microsoft', description: 'Integrates ESLint JavaScript/TypeScript diagnostics', installs: '39.4M', rating: '4.6', installed: false },
  { id: 'ext-tailwind', name: 'Tailwind CSS IntelliSense', publisher: 'Tailwind Labs', description: 'Intelligent Tailwind CSS class tooling for web', installs: '16.2M', rating: '4.8', installed: false },
];
