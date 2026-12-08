// Treats entity id 0 as falsy (`if (selection)`), so selecting 0 reads as "No selection".
export const rule = "SPEC-ID0-001";
export const edit = facts => { facts.entityZero = { ...facts.entityZero, status: "No selection", ariaSelected: "false", selection: null }; };
