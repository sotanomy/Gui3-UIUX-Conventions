// The form owns its draft. Committed settings change only when Apply succeeds.
function stateSemanticsFixture() {
  return '<form class="state-semantics" aria-label="Capture setup">' +
    '<fieldset><legend>Capture channel</legend><div class="capture-channels">' +
      ['A', 'B'].map(channel =>
        '<button type="button" class="capture-channel" data-channel="' + channel + '" aria-label="Channel ' + channel + '" aria-pressed="false">' +
        '<span>Channel ' + channel + '</span><small class="capture-selection"></small><small class="capture-current"></small></button>'
      ).join('') +
    '</div></fieldset>' +
    '<div class="capture-settings"><label>Samples <input name="samples" type="number" min="1" max="1024" step="1" required value="128" aria-describedby="capture-range capture-result"></label>' +
    '<button type="submit" class="capture-apply" disabled>Apply capture</button></div>' +
    '<p id="capture-range">1–1024 samples. Captures below 64 samples produce a warning.</p>' +
    '<p class="capture-readout"></p><p id="capture-result" role="status" aria-live="polite" aria-atomic="true"></p>' +
    '</form>';
}

function wireStateSemantics(form) {
  const channels = [...form.querySelectorAll('[data-channel]')];
  const samples = form.elements.namedItem('samples');
  const apply = form.querySelector('.capture-apply');
  const status = form.querySelector('[role="status"]');
  const readout = form.querySelector('.capture-readout');
  let selected = 'A';
  let current = 'A';
  let committed = 128;
  let justApplied = false;
  const labels = {info:'Information', warning:'Warning', error:'Error', success:'Success'};
  const glyphs = {info:'info', warning:'warning', error:'error', success:'pass'};

  function render() {
    const valid = samples.validity.valid;
    const count = samples.valueAsNumber;
    const dirty = selected !== current || count !== committed;
    for (const button of channels) {
      const isSelected = button.dataset.channel === selected;
      const isCurrent = button.dataset.channel === current;
      button.setAttribute('aria-pressed', String(isSelected));
      if (isCurrent) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
      button.querySelector('.capture-selection').textContent = isSelected ? 'Selected' : '';
      button.querySelector('.capture-current').textContent = isCurrent ? 'Current' : '';
      button.dataset.marker = isSelected ? 'selection-bg selection-fg' : '';
    }
    samples.setAttribute('aria-invalid', String(!valid));
    apply.disabled = !valid || !dirty;
    apply.dataset.marker = apply.disabled ? 'disabled-fg' : 'button-bg button-fg';
    readout.textContent = 'Current capture · Channel ' + current + ' · ' + committed + ' samples';
    let state = 'info';
    let message = dirty ? 'Apply capture to use these settings.' : 'Choose a channel or edit the sample count.';
    if (!valid) {
      state = 'error';
      message = 'Enter a whole number from 1 to 1024.';
    } else if (count < 64) {
      state = 'warning';
      message = 'Short capture: fewer than 64 samples.';
    } else if (justApplied) {
      state = 'success';
      message = 'Applied Channel ' + current + ' with ' + committed + ' samples.';
    }
    const text = labels[state] + ' · ' + message;
    if (status.textContent !== text) {
      status.dataset.severity = state;
      status.dataset.marker = state + '-fg';
      status.innerHTML = icon(glyphs[state]);
      status.append(document.createTextNode(text));
    }
  }
  for (const button of channels) {
    button.addEventListener('click', () => {
      selected = button.dataset.channel;
      justApplied = false;
      render();
    });
  }
  samples.addEventListener('input', () => { justApplied = false; render(); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (apply.disabled || !samples.checkValidity()) return;
    current = selected;
    committed = samples.valueAsNumber;
    justApplied = true;
    render();
    // The committed action becomes disabled; keep keyboard focus in the specimen.
    channels.find(button => button.dataset.channel === current).focus({preventScroll:true});
  });
  render();
}
