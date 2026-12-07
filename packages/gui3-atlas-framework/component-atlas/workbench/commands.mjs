// Local Workbench command adapter. Records emitted command IDs; ids are compared with ===.
export function createAdapter() {
  const log = [];
  return {
    log,
    emit(commandId, detail = {}) { log.push({commandId, ...detail}); },
    count(commandId) { return commandId === undefined ? log.length : log.filter(entry => entry.commandId === commandId).length; },
    ids() { return log.map(entry => entry.commandId); },
  };
}

// Mirror the package command shapes: an entityId of 0 is kept (compare with === undefined).
export const pressCommand = entityId => entityId === undefined ? {type: 'press'} : {type: 'press', entityId};
export const menuCommand = (itemId, entityId) => entityId === undefined ? {type: 'menu', itemId} : {type: 'menu', itemId, entityId};
export const changeCommand = (value, entityId) => entityId === undefined ? {type: 'change', value} : {type: 'change', value, entityId};
