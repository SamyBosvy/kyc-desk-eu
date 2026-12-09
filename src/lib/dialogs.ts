/** Escape closes the dialog on top: clicks its Close button, so each dialog keeps its own closing logic. */
export function closeTopDialog(closeLabel: string, root: ParentNode = document): boolean {
  const dialogs = [...root.querySelectorAll<HTMLElement>('.modal-backdrop [role="dialog"]')];
  const top = dialogs[dialogs.length - 1];
  const button = top?.querySelector<HTMLButtonElement>(`button[aria-label="${CSS.escape(closeLabel)}"]`);
  if (!button) return false;
  button.click();
  return true;
}
