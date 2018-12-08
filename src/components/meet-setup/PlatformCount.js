// vim: set ts=2 sts=2 sw=2 et:

import React from "react";
import { connect } from "react-redux";
import PropTypes from "prop-types";

import { ControlLabel, FormGroup, FormControl } from "react-bootstrap";

import { setPlatformsOnDay } from "../../actions/meetSetupActions";

class PlatformCount extends React.Component {
  constructor() {
    super();
    this.handleChange = this.handleChange.bind(this);
  }
  handleChange(event) {
    const { day } = this.props;
    this.props.setPlatformsOnDay({
      day: day,
      platforms: event.target.value
    });
  }
  render() {
    const { platformsOnDay } = this.props.meet;
    const { day } = this.props;
    const label = "Platforms on Day " + day;
    return (
      <FormGroup>
        <ControlLabel>{label}</ControlLabel>
        <div>
          <FormControl type="number" placeholder={label} defaultValue={platformsOnDay} onChange={this.handleChange} />
        </div>
      </FormGroup>
    );
  }
}

PlatformCount.propTypes = {
  meet: PropTypes.shape({
    platformsOnDay: PropTypes.object.isRequired
  }).isRequired,
  setPlatformsOnDay: PropTypes.func.isRequired,
  day: PropTypes.number.isRequired
};

const mapStateToProps = state => ({
  ...state
});

const mapDispatchToProps = dispatch => {
  return {
    setPlatformsOnDay: data => dispatch(setPlatformsOnDay(data))
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(PlatformCount);
