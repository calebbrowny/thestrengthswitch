// vim: set ts=2 sts=2 sw=2 et:

import React from "react";
import { connect } from "react-redux";
import { sampleAction } from "../actions/sampleAction";
import { Link } from "react-router-dom";
import PropTypes from "prop-types";

// Allows react component to subscribe to redux state updates
const mapStateToProps = state => ({
  ...state
});

const mapDispatchToProps = dispatch => {
  return {
    sampleAction: text => dispatch(sampleAction(text))
  };
};

class SampleComponent extends React.Component {
  sayHello = event => {
    this.props.sampleAction("Hello world");
  };

  render() {
    const { result } = this.props.sampleReducer;
    return (
      <div>
        <button onClick={this.sayHello}>Say Hello</button>
        <Link to="/test">Go to second page</Link>
        <div>{result}</div>
      </div>
    );
  }
}

SampleComponent.propTypes = {
  sampleAction: PropTypes.func,
  sampleReducer: PropTypes.shape({
    result: PropTypes.string
  })
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(SampleComponent);
