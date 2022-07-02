// vim: set ts=2 sts=2 sw=2 et:
//
// This file is part of OpenLifter, simple Powerlifting meet software.
// Copyright (C) 2019 The OpenPowerlifting Project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as
// published by the Free Software Foundation, either version 3 of the
// License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program.  If not, see <https://www.gnu.org/licenses/>.

// Defines an input of a single weight, during configuration.
// Since it's for configuration, it doesn't have an associated success/failure value.
//
// For consistency purposes, weights are always stored in kg.

import React from "react";
import { connect } from "react-redux";

import FormControl from "react-bootstrap/FormControl";
import FormGroup from "react-bootstrap/FormGroup";
import Toast from "react-bootstrap/Toast";

import { updateRegistration } from "../../actions/registrationActions";
import { enterAttempt } from "../../actions/liftingActions";

import { liftToAttemptFieldName } from "../../logic/entry";
import { kg2lbs, lbs2kg, string2number, displayWeight } from "../../logic/units";
import { checkWeightLoadable } from "../../logic/barLoad";

import { Entry, Language, Lift, Validation, ValidationMessage, Plate } from "../../types/dataTypes";
import { GlobalState } from "../../types/stateTypes";
import { assertString } from "../../types/utils";
import { Dispatch } from "redux";

import stylesNotificationToast from "../common/NotificationToast.module.scss";

interface OwnProps {
  id: number; // The EntryID.

  // The valid type here should be all keys of Entry where the value is a number
  // Something like keyof<Partial> where (key,value) => typeof value === Number - if that is possible in typescript?
  // Otherwise manually specifying all the valid keys of Entry is a fair approach too!
  field?: "bodyweightKg";
  disabled: boolean;

  // Optional attributes used only for lifts (as opposed to for bodyweights).
  placeholder?: string;
  lift?: Lift;
  attemptOneIndexed?: number;
  multipleOf?: number;
}

interface StateProps {
  inKg: boolean;
  weightKg: number;
  language: Language;
  squatBarAndCollarsWeightKg: number;
  benchBarAndCollarsWeightKg: number;
  deadliftBarAndCollarsWeightKg: number;
  plates: ReadonlyArray<Plate>;
}

interface DispatchProps {
  updateRegistration: (entryId: number, obj: Partial<Entry>) => void;
  enterAttempt: (entryId: number, lift: Lift, attemptOneIndexed: number, weightKg: number) => void;
}

type Props = OwnProps & StateProps & DispatchProps;

interface InternalState {
  validationStatus: Validation;
  validationMessage: ValidationMessage;
  validationToastVisible: boolean;
  weightStr: string;
}

class WeightInput extends React.Component<Props, InternalState> {
  constructor(props: Props) {
    super(props);
    this.getBarAndCollarsWeightKg = this.getBarAndCollarsWeightKg.bind(this);
    this.validate = this.validate.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.handleBlur = this.handleBlur.bind(this);
    this.hideValidationToast = this.hideValidationToast.bind(this);

    let weight = this.props.weightKg;
    if (!this.props.inKg) {
      weight = kg2lbs(weight);
    }

    // Internal state, for purposes of validation.
    // To avoid confusion (auto-rounding) when typing, just store a String.
    this.state = {
      // Prefer displaying an empty string to 0.0.
      weightStr: weight === 0.0 ? "" : displayWeight(weight, props.language),
      validationStatus: null,
      validationMessage: "",
      validationToastVisible: false,
    };
  }

  getBarAndCollarsWeightKg = (): number => {
    switch (this.props.lift) {
      case "S":
        return this.props.squatBarAndCollarsWeightKg;
      case "B":
        return this.props.benchBarAndCollarsWeightKg;
      case "D":
        return this.props.deadliftBarAndCollarsWeightKg;
      default:
        return 0;
    }
  };

  validate = (): [Validation, ValidationMessage] => {
    const weightNum = string2number(this.state.weightStr);
    if (isNaN(weightNum)) return ["error", this.state.weightStr + " is not a number"];
    if (weightNum < 0) return ["error", weightNum + " is negative"];

    // check to see if there are any errors in plate loading
    // this is a warning and not an error, in case comp crew is going
    // to use extra plates or a special bar incidentally for this lift
    const margin = checkWeightLoadable(weightNum, this.getBarAndCollarsWeightKg(), this.props.plates, this.props.inKg);
    if (margin > 0) {
      const lower: number = weightNum - margin;
      const upper: number = weightNum + margin;
      return [
        "warning",
        "Attempt " +
          weightNum +
          " cannot be loaded with configured plate set, nearest valid weights are " +
          lower +
          " and " +
          upper,
      ];
    }

    if (this.props.multipleOf !== undefined && weightNum % this.props.multipleOf !== 0.0) {
      return [
        "warning",
        "Attempt " +
          weightNum +
          " is not a multiple of " +
          this.props.multipleOf +
          ", usually this should only be allowed for record attempts",
      ];
    }

    if (this.state.weightStr.length > 0) return ["success", null];
    return [null, null];
  };

  // Update the internal state, used for validation.
  handleChange = (event: React.BaseSyntheticEvent) => {
    const weightStr = event.currentTarget.value;
    if (assertString(weightStr)) {
      this.setState({ weightStr: weightStr });
    }
  };

  // Update the Redux store.
  handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const weightNum = string2number(event.currentTarget.value);

    const [validationStatus, validationMessage] = this.validate();

    this.setState({ validationStatus: validationStatus });
    this.setState({ validationMessage: validationMessage });

    if (validationStatus === "error" || validationStatus === "warning") {
      this.setState({ validationToastVisible: true });
    } else {
      this.setState({ validationToastVisible: false });
    }

    if (validationStatus === "error") {
      return;
    }

    const weightKg = this.props.inKg ? weightNum : lbs2kg(weightNum);
    if (this.props.weightKg === weightKg) {
      return;
    }

    // If "attempt" is set, a specific attempt is selected.
    if (this.props.attemptOneIndexed !== undefined && this.props.lift !== undefined) {
      const attemptOneIndexed = this.props.attemptOneIndexed;
      const lift = this.props.lift;
      this.props.enterAttempt(this.props.id, lift, attemptOneIndexed, weightKg);
    } else if (this.props.field !== undefined) {
      // Otherwise, the field is a Number.
      const newfields: Partial<Entry> = {};
      newfields[this.props.field] = weightKg;
      this.props.updateRegistration(this.props.id, newfields);
    }
  };

  hideValidationToast = () => {
    this.setState({ validationToastVisible: false });
    return;
  };

  render() {
    // FormGroup provides a default padding of 15, but FormGroup is only being
    // used here to accept a validationState. It's not really a group.
    const undoDefaultPadding = { marginBottom: "0" };

    const validationToastHeaderName =
      this.state.validationStatus !== null ? this.state.validationStatus.toUpperCase() : "";

    return (
      <FormGroup style={undoDefaultPadding}>
        <FormControl
          disabled={this.props.disabled}
          placeholder={this.props.placeholder}
          type="text"
          value={this.state.weightStr}
          onChange={this.handleChange}
          onBlur={this.handleBlur}
          isValid={this.state.validationStatus === "success"}
          isInvalid={this.state.validationStatus === "error"}
          className={this.state.validationStatus === "warning" ? "is-warning" : undefined}
        />
        <Toast
          show={this.state.validationToastVisible}
          onClose={this.hideValidationToast}
          className={
            stylesNotificationToast.notification_toast +
            " " +
            (this.state.validationStatus === "warning"
              ? stylesNotificationToast.warning_toast
              : stylesNotificationToast.error_toast)
          }
        >
          <Toast.Header>
            <strong>{validationToastHeaderName}</strong>
          </Toast.Header>
          <Toast.Body>{this.state.validationMessage}</Toast.Body>
        </Toast>
      </FormGroup>
    );
  }
}

const mapStateToProps = (state: GlobalState, ownProps: OwnProps): StateProps => {
  // Only have props for the entry corresponding to this one row.
  const lookup = state.registration.lookup;
  const entry = state.registration.entries[lookup[ownProps.id]];

  // If `field` is set, then read the Number from the given field name.
  let weightKg = 0.0;
  if (ownProps.field !== undefined) {
    weightKg = entry[ownProps.field];
  } else if (ownProps.lift !== undefined && ownProps.attemptOneIndexed !== undefined) {
    // Otherwise, refer to a specific lift and attempt.
    const lift = ownProps.lift;
    const attemptOneIndexed = ownProps.attemptOneIndexed;
    const field = liftToAttemptFieldName(lift);
    weightKg = entry[field][attemptOneIndexed - 1];
  }
  return {
    inKg: state.meet.inKg,
    weightKg: weightKg,
    language: state.language,
    squatBarAndCollarsWeightKg: state.meet.squatBarAndCollarsWeightKg,
    benchBarAndCollarsWeightKg: state.meet.benchBarAndCollarsWeightKg,
    deadliftBarAndCollarsWeightKg: state.meet.deadliftBarAndCollarsWeightKg,
    plates: state.meet.plates,
  };
};

const mapDispatchToProps = (dispatch: Dispatch): DispatchProps => {
  return {
    updateRegistration: (entryId, obj) => dispatch(updateRegistration(entryId, obj)),
    enterAttempt: (entryId, lift, attemptOneIndexed, weightKg) =>
      dispatch(enterAttempt(entryId, lift, attemptOneIndexed, weightKg)),
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(WeightInput);
