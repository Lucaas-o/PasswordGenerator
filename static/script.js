import {
  CHAR_SETS,
  HISTORY_LIMIT,
  addToHistory,
  entropyBits,
  generateSecurePassword
} from './password-core.js';

document.addEventListener('DOMContentLoaded', () => {
  const passwordField = document.getElementById('password');
  const toggleVisibilityBtn = document.getElementById('toggle-visibility');
  const copyButton = document.getElementById('copy-button');
  const lengthInput = document.getElementById('password-length');
  const lengthDisplay = document.getElementById('length-display');
  const lowercaseCheck = document.getElementById('lowercase');
  const uppercaseCheck = document.getElementById('uppercase');
  const numbersCheck = document.getElementById('numbers');
  const symbolsCheck = document.getElementById('symbols');
  const generateButton = document.getElementById('generate-password');
  const regenButton = document.getElementById('regen-button');
  const emptyOptionsMessage = document.getElementById('empty-options-message');
  const strengthValue = document.getElementById('strength-value');
  const entropyLabel = document.getElementById('entropy-label');
  const strengthBar = document.getElementById('strength-bar');
  const strengthTrack = strengthBar.parentElement;
  const historyList = document.getElementById('password-history');
  const clearHistoryButton = document.getElementById('clear-history');
  const exportUserInput = document.getElementById('export-user');
  const downloadPasswordBtn = document.getElementById('download-password');
  const themeSwitch = document.getElementById('theme-switch');
  const toast = document.getElementById('toast');
  const srLive = document.getElementById('sr-live');
  const yearSpan = document.getElementById('year');

  let currentPassword = '';
  let isMasked = false;
  let generatedHistory = [];
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function announce(message) {
    srLive.textContent = '';
    setTimeout(() => { srLive.textContent = message; }, 50);
  }

  function getSelectedSets() {
    const sets = [];
    if (lowercaseCheck.checked) sets.push(CHAR_SETS.lowercase);
    if (uppercaseCheck.checked) sets.push(CHAR_SETS.uppercase);
    if (numbersCheck.checked) sets.push(CHAR_SETS.numbers);
    if (symbolsCheck.checked) sets.push(CHAR_SETS.symbols);
    return sets;
  }

  function updateStrength(length, sets) {
    if (!sets.length) {
      strengthValue.textContent = 'Unavailable';
      strengthValue.className = 'weak';
      entropyLabel.textContent = '(0 bits)';
      strengthBar.className = 'strength-bar weak';
      strengthBar.style.width = '0%';
      strengthTrack.setAttribute('aria-valuenow', '0');
      return;
    }
    const setSizes = sets.map((set) => new Set(set).size);
    const entropy = Math.round(entropyBits(length, setSizes));
    let label, cls, pct;
    if (entropy < 55) { label = 'Weak'; cls = 'weak'; pct = 33; }
    else if (entropy < 85) { label = 'Medium'; cls = 'medium'; pct = 66; }
    else { label = 'Strong'; cls = 'strong'; pct = 100; }
    strengthValue.textContent = label;
    strengthValue.className = cls;
    entropyLabel.textContent = `(${entropy} bits)`;
    strengthBar.className = `strength-bar ${cls}`;
    strengthBar.style.width = `${pct}%`;
    strengthTrack.setAttribute('aria-valuenow', String(pct));
  }

  function renderPasswordField() {
    passwordField.value = isMasked ? '•'.repeat(currentPassword.length) : currentPassword;
  }

  function renderHistory() {
    historyList.innerHTML = '';
    generatedHistory.forEach((password) => {
      const li = document.createElement('li');
      li.textContent = isMasked ? '•'.repeat(password.length) : password;
      li.setAttribute('role', 'button');
      li.setAttribute('tabindex', '0');
      li.setAttribute('aria-label', 'Copy this password');
      const select = () => {
        currentPassword = password;
        renderPasswordField();
        updateStrength(parseInt(lengthInput.value, 10), getSelectedSets());
        copyToClipboard(password);
      };
      li.addEventListener('click', select);
      li.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select();
        }
      });
      historyList.appendChild(li);
    });
  }

  async function copyToClipboard(text) {
    if (!text) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('execCommand failed');
      }
      showToast('Password copied!');
      copyButton.classList.add('copied');
      setTimeout(() => copyButton.classList.remove('copied'), 1000);
    } catch {
      showToast('Copy failed — select and copy manually');
    }
  }

  function syncEmptyState() {
    const empty = getSelectedSets().length === 0;
    generateButton.disabled = empty;
    regenButton.disabled = empty;
    emptyOptionsMessage.hidden = !empty;
    if (empty) {
      currentPassword = '';
      renderPasswordField();
      updateStrength(0, []);
    }
  }

  function generatePassword(addHistory = true) {
    const sets = getSelectedSets();
    syncEmptyState();
    if (!sets.length) return;
    const length = parseInt(lengthInput.value, 10);
    currentPassword = generateSecurePassword(length, sets);
    renderPasswordField();
    updateStrength(length, sets);
    if (addHistory) {
      generatedHistory = addToHistory(generatedHistory, currentPassword);
      renderHistory();
    }
    announce(`New ${strengthValue.textContent.toLowerCase()} password generated, ${length} characters`);
  }

  function downloadPassword() {
    if (!currentPassword) {
      showToast('No password to download');
      return;
    }
    if (!window.confirm('Download this password in an unencrypted text file?')) return;
    const label = exportUserInput.value.trim();
    const content = `${label ? `label: ${label}\n` : ''}password: ${currentPassword}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'password.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded password.txt');
  }

  toggleVisibilityBtn.addEventListener('click', () => {
    isMasked = !isMasked;
    toggleVisibilityBtn.setAttribute('aria-pressed', String(isMasked));
    toggleVisibilityBtn.setAttribute('aria-label', isMasked ? 'Show password' : 'Hide password');
    renderPasswordField();
    renderHistory();
  });
  lengthInput.addEventListener('input', () => {
    lengthDisplay.textContent = lengthInput.value;
    generatePassword(false);
  });
  lengthInput.addEventListener('change', () => {
    generatedHistory = addToHistory(generatedHistory, currentPassword);
    renderHistory();
  });
  [lowercaseCheck, uppercaseCheck, numbersCheck, symbolsCheck].forEach((box) => {
    box.addEventListener('change', () => generatePassword(true));
  });
  generateButton.addEventListener('click', () => generatePassword(true));
  regenButton.addEventListener('click', () => generatePassword(true));
  copyButton.addEventListener('click', () => copyToClipboard(currentPassword));
  clearHistoryButton.addEventListener('click', () => {
    generatedHistory = [];
    renderHistory();
    showToast('History cleared');
  });
  downloadPasswordBtn.addEventListener('click', downloadPassword);

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    themeSwitch.setAttribute('aria-pressed', String(isDark));
    themeSwitch.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    try { localStorage.setItem('theme', theme); } catch {}
  }
  themeSwitch.addEventListener('click', () => {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
  generatePassword(true);
});
