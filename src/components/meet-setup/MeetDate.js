// vim: set ts=2 sts=2 sw=2 et:
//
// Defines the MeetDate date picker

import React from "react";
import { connect } from "react-redux";
import PropTypes from "prop-types";
import DatePicker from "react-datepicker";

import { ControlLabel, FormGroup } from "react-bootstrap";

import { setMeetDate } from "../../actions/meetSetupActions";

const mapStateToProps = state => ({
  ...state
});

const mapDispatchToProps = dispatch => {
  return {
    setMeetDate: date => dispatch(setMeetDate(date))
  };
};

class MeetDate extends React.Component {
  render() {
    const { date } = this.props.meet;
    return (
      <FormGroup>
        <ControlLabel>Meet Date</ControlLabel>
        <DatePicker selected={date} onChange={setMeetDate} />
      </FormGroup>
    );
  }
}

// Verifies the shape of the "props" given the component.
MeetDate.propTypes = {
  meet: PropTypes.shape({
    date: PropTypes.instanceOf(Date).isRequired
  }).isRequired,
  setMeetDate: PropTypes.func.isRequired
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(MeetDate);
