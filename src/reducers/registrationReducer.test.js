// vim: set ts=2 sts=2 sw=2 et:

import reducer from "./registrationReducer";

const initialState = {
  nextEntryId: 5000,
  entries: [],
  lookup: {}
};

describe("registrationReducer", () => {
  it("returns the initial state", () => {
    expect(reducer(undefined, {})).toEqual(initialState);
  });
  it("handles NEW_DEFAULT_REGISTRATION", () => {
    const newState = reducer(initialState, {
      type: "NEW_DEFAULT_REGISTRATION"
    });
    // After the reducer runs, it should have an entry
    expect(newState.entries).toBeDefined();
    expect(newState.entries.length === 1).toBeTruthy();
    // The next id should be 1 higher than the id of the initial state
    expect(newState.nextEntryId).toEqual(initialState.nextEntryId + 1);
    // There should be a lookup defined with the original id
    expect(newState.lookup).toBeDefined();
    expect(newState.lookup.hasOwnProperty(initialState.nextEntryId)).toBeTruthy();
  });
});
