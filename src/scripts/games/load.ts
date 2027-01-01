// Brings a game on the first press of its button. The address waits in an inert <script> inside the template
// beside the button, so nothing of the game is loaded before. The game then takes over `onclick` and starts.
export function load(button: HTMLButtonElement) {
  const name = button.lastElementChild!, data = (button.nextElementSibling as HTMLTemplateElement).content.querySelector('script')!;
  button.onclick = () => {
    button.onclick = null;
    const s = document.createElement('script');
    s.type = 'module'; s.src = data.src;
    s.onerror = () => { name.textContent = button.dataset.failed!; load(button); };
    document.head.append(s);
  };
}
