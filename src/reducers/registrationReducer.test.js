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
  it("handles DELETE_REGISTRATION", () => {
    // Small subset of the state containing relevant parts
    // We'll use this so we can see which item was deleted after the reducer runs
    let preDeleteState = {
      nextEntryId: 5002,
      entries: [
        {
          id: 5000
        },
        {
          id: 5001
        }
      ],
      lookup: {
        "5000": 1,
        "5001": 0
      }
    };

    // First we'll do a "delete" on an id that doesn't actually exist
    const unchangedState = reducer(preDeleteState, {
      type: "DELETE_REGISTRATION",
      entryId: 9999
    });

    // It shouldn't invalidate the entries
    expect(unchangedState.entries).toBeDefined();
    // The id didn't exist, so the state should be unchanged
    expect(unchangedState.entries).toEqual(preDeleteState.entries);

    // Now let's actually delete an entry
    const newState = reducer(preDeleteState, {
      type: "DELETE_REGISTRATION",
      entryId: 5000
    });

    // There should be one less entry
    expect(newState.entries.length).toEqual(preDeleteState.entries.length - 1);
    // The given ID for deletion should no longer be present
    expect(newState.entries[0].id).toEqual(5001);
    // There should no longer be a lookup value for the given ID
    expect(newState.lookup.hasOwnProperty("5000")).toBeFalsy();
  });
});
