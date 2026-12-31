export function HelpPage() {
  return (
    <div>
      <h1>Help</h1>
      <p>Parents create an account, add child profiles with a PIN, and share the family code. Students pick their profile and enter the PIN. Homework and tests are graded after submit, then worked solutions appear.</p>
      <p>Practice checks answers immediately. Assignments do not show answers until the student submits.</p>
    </div>
  );
}

export function AccountPage() {
  return (
    <div>
      <h1>Account</h1>
      <p>Switch the color theme for this device.</p>
      <button
        type="button"
        onClick={() => {
          const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.dataset.theme = next;
          localStorage.setItem('abacus.theme', next);
        }}
        style={{ minHeight: 44 }}
      >
        Toggle dark mode
      </button>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div>
      <h1>Page not found</h1>
      <p><a href="/">Go home</a></p>
    </div>
  );
}
