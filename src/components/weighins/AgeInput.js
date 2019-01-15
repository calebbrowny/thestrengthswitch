// vim: set ts=2 sts=2 sw=2 et:
// @flow
//
// An editable component for age of the lifter on the weigh ins page

import React from "react";
import { connect } from "react-redux";

import { FormControl, FormGroup } from "react-bootstrap";

import { updateRegistration } from "../../actions/registrationActions";

<<<<<<< HEAD
import type { Registration } from "../../reducers/registrationReducer";

type Props = {
  id: number,
  age: number,
  updateRegistration: (number, any) => Registration
=======
import type { Entry } from "../../reducers/registrationReducer";

type Props = {
  entryId: number,
  age: number,
  updateRegistration: (number, any) => Entry
>>>>>>> Add age input
};

type State = {
  value: string
};

class AgeInput extends React.Component<Props, State> {
  constructor(props) {
    super(props);

    this.handleChange = this.handleChange.bind(this);
    this.handleBlur = this.handleBlur.bind(this);

    let ageStr = "";
    if (this.props.age !== 0) {
      ageStr = String(this.props.age);
    }

    this.state = {
      value: ageStr
    };
  }

  getValidationState() {
    const { value } = this.state;

    if (value === "") return null;

    const asNumber = Number(value);
    if (isNaN(asNumber)) return "error";
<<<<<<< HEAD
    if (asNumber <= 0) return "warning";
=======
    if (asNumber < 0) return "warning";
>>>>>>> Add age input
    return null;
  }

  handleChange = event => {
    const value = event.target.value;
    this.setState({ value: value });
  };

  handleBlur = event => {
    if (this.getValidationState() === "error") {
      return;
    }

<<<<<<< HEAD
    const entryId = this.props.id;

    this.props.updateRegistration(entryId, { age: Number(this.state.value) });
=======
    const entryId = this.props.entryId;

    this.props.updateRegistration(entryId, { age: this.state.value });
>>>>>>> Add age input
  };

  render() {
    return (
      <FormGroup validationState={this.getValidationState()} style={{ marginBottom: 0 }}>
        <FormControl
          type="text"
          placeholder=""
          value={this.state.value}
          onChange={this.handleChange}
          onBlur={this.handleBlur}
          //className={styles.ageInput}
        />
      </FormGroup>
    );
  }
}

const mapDispatchToProps = dispatch => {
  return {
    updateRegistration: (entryId, obj) => dispatch(updateRegistration(entryId, obj))
  };
};

export default connect(
  null,
  mapDispatchToProps
)(AgeInput);
