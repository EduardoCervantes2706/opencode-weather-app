export interface MenuOption {
  key: string;
  label: string;
  execute: () => Promise<void> | void;
}
