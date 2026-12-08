// Drops the HexAddressField draft when the React TSX tab or a route change unmounts the specimen.
export const rule = "SPEC-DRAFT-001";
export const edit = facts => { facts.retention = facts.retention.map((step, index) => (index === 0 ? { ...step, invalid: null } : step)); };
