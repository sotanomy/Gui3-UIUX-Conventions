import assert from 'node:assert/strict';

export async function verifyFields(page, open) {
  // The surrounding review shell can contain its own commands or repeated status messages.
  // Query the active scenario so each assertion exercises the packed UI that a reviewer sees.
  const fixture = page.locator('.field-fixture');
  const field = name=>fixture.getByLabel(name,{exact:true});
  const select = name=>fixture.getByRole('combobox',{name,exact:true});
  const button = name=>fixture.getByRole('button',{name,exact:true});
  const output = async (name,value)=>assert.equal(await field(name).textContent(),value);

  await open('fields-native-submit');
  const session=field('Session name');
  await button('Save session').click();
  await output('Saved session','No session saved.');
  assert.ok(await session.evaluate(el=>el.validity.valueMissing && el.ownerDocument.activeElement===el));
  await select('Clock source').selectOption('External');
  await session.fill('Bench');
  await session.press('Enter');
  await output('Saved session','Bench · External');

  await open('fields-offset-draft');
  const offset=field('Offset (ms)');
  for(const draft of ['-','', '2.']) {
    await offset.fill(draft);
    await offset.press('Enter');
    assert.equal(await offset.inputValue(),draft);
    assert.equal(await offset.getAttribute('aria-invalid'),'true');
    await output('Applied offset','2 ms');
  }
  await offset.fill('-.5');await offset.press('Enter');
  await output('Applied offset','-0.5 ms');
  await offset.fill('0');await button('Apply offset').click();
  await output('Applied offset','0 ms');
  assert.equal(await offset.getAttribute('aria-invalid'),'false');

  await open('fields-buffer-range');
  const length=field('Buffer length (samples)');
  for(const invalid of ['17','8192','']) {
    await length.fill(invalid);await button('Allocate buffer').click();
    assert.equal(await length.getAttribute('aria-invalid'),'true');
    assert.ok(await length.evaluate(el=>el.ownerDocument.activeElement===el));
    await output('Allocated samples','64 samples');
  }
  await length.fill('128');await length.press('Enter');await output('Allocated samples','128 samples');

  await open('fields-live-readback');
  const threshold=field('Threshold draft (mV)');
  await threshold.fill('80');
  await button('Receive sample').click();
  await output('Live threshold','41 mV');
  assert.equal(await threshold.inputValue(),'80');
  await button('Discard draft').click();assert.equal(await threshold.inputValue(),'41');
  await threshold.fill('90');await button('Apply threshold').click();await output('Live threshold','90 mV');
  assert.equal(await button('Apply threshold').isDisabled(),true);

  await open('fields-access-mode');
  const access=select('Channel access'), id=field('Channel identifier');
  await access.selectOption('readonly');
  assert.ok(await id.evaluate(el=>el.readOnly && !el.disabled));
  await id.focus();assert.ok(await id.evaluate(el=>el===el.ownerDocument.activeElement));
  await button('Inspect form data').click();await output('Channel form payload','channel = RX-0');
  await access.selectOption('unavailable');
  assert.equal(await id.isDisabled(),true);
  await button('Inspect form data').click();await output('Channel form payload','No channel field');

  await open('fields-dependent-port');
  const bridge=select('Bridge'),port=select('Port');
  await bridge.selectOption('bridge-b');assert.equal(await port.inputValue(),'Clock');
  await bridge.selectOption('bridge-a');await port.selectOption('RX');
  await bridge.selectOption('bridge-b');assert.equal(await port.inputValue(),'');
  assert.equal(await button('Connect port').isDisabled(),true);
  await port.selectOption('TX');await button('Connect port').click();await output('Connected port','Bridge B / TX');
  await bridge.selectOption('offline');assert.equal(await port.isDisabled(),true);
  assert.equal(await button('Connect port').isDisabled(),true);

  await open('fields-form-reset');
  await field('File stem').fill('bench');await select('File format').selectOption('json');
  await button('Save export').click();await output('Last export','bench.json');
  await button('Reset draft').click();assert.equal(await field('File stem').inputValue(),'capture');
  assert.equal(await select('File format').inputValue(),'csv');await output('Last export','bench.json');

  await open('fields-entity-drafts');
  const channel=select('Inspected channel'),alias=field('Channel alias');
  await alias.fill('Lane zero');await channel.selectOption('tx-0');
  assert.equal(await alias.inputValue(),'Transmit');await output('Applied alias','Transmit');
  await channel.selectOption('rx-0');assert.equal(await alias.inputValue(),'Lane zero');
  await output('Applied alias','Receive');
  await button('Save channel alias').click();await output('Applied alias','Lane zero');
  await channel.selectOption('tx-0');await output('Applied alias','Transmit');

  await open('feedback-status-action');
  const badge=fixture.getByRole('status');
  await badge.click();assert.equal(await badge.textContent(),'Paused');
  assert.ok(await badge.evaluate(el=>el.tabIndex<0));
  await button('Resume monitor').press('Space');assert.equal(await badge.textContent(),'Watching');

  await open('feedback-loading-retry');
  const metadata=fixture.getByRole('region',{name:'Capture metadata'}),message=fixture.getByRole('status');
  await button('Read metadata').click();
  assert.equal(await metadata.getAttribute('aria-busy'),'true');
  assert.equal(await metadata.locator('.gui3-skeleton[aria-hidden=true]').count(),2);
  await button('Retry metadata').waitFor();assert.equal(await metadata.getAttribute('aria-busy'),'false');
  assert.equal(await metadata.locator('.gui3-skeleton').count(),0);
  assert.match(await message.textContent(),/unavailable/);
  await button('Retry metadata').click();
  await metadata.getByText('Trace CSV',{exact:true}).waitFor();
  assert.equal(await metadata.getAttribute('aria-busy'),'false');assert.equal(await metadata.locator('.gui3-skeleton').count(),0);

  await open('feedback-empty-results');
  const filter=field('Filter faults'),matchList=fixture.getByRole('list',{name:'Matching faults'});
  await filter.fill('Clock');assert.equal(await matchList.getByRole('listitem').count(),1);
  await filter.fill('timeout');assert.equal(await matchList.count(),0);
  assert.equal(await fixture.getByRole('status').textContent(),'No matching faults.');
  await button('Clear fault filter').click();assert.equal(await matchList.getByRole('listitem').count(),3);

  await open('feedback-stale-response');
  await button('Request reading').click();await select('Probe').selectOption('B');await button('Request reading').click();
  await button('Deliver B #2').click();await output('Selected probe reading','37 mV');
  await button('Deliver A #1').click();await output('Selected probe reading','37 mV');
  await fixture.getByText('Ignored stale A #1.',{exact:true}).waitFor();
  await button('Request reading').click();await button('Request reading').click();
  await button('Deliver B #3').click();await fixture.getByText('Ignored stale B #3.',{exact:true}).waitFor();
  await button('Deliver B #4').click();await fixture.getByText('Accepted B #4.',{exact:true}).waitFor();

  await open('feedback-local-shortcut');
  const annotation=field('Annotation');
  await annotation.fill('  Wake  ');await annotation.press('Control+Enter');await output('Saved annotation','Wake');
  await annotation.fill('Uncommitted');await annotation.blur();
  await page.keyboard.press('Control+Enter');await output('Saved annotation','Wake');
  await button('Save annotation').click();await output('Saved annotation','Uncommitted');
  assert.ok(await fixture.locator('kbd').evaluateAll(elements=>elements.length===2 && elements.every(el=>el.tabIndex<0)));

  await open('feedback-reading-quality');
  const use=button('Use as reference');
  await use.click();await output('Current reference','24 mV');
  await button('Disconnect probe').click();assert.equal(await use.isDisabled(),true);
  await output('Observed level','24 mV');
  await fixture.getByText('Stale — last known',{exact:true}).waitFor();
  await button('Reconnect probe').click();await output('Observed level','27 mV');await output('Current reference','24 mV');
  await use.click();await output('Current reference','27 mV');
}
