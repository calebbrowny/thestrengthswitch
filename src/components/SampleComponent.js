// vim: set ts=2 sts=2 sw=2 et:

import React from "react";
import { connect } from "react-redux";
import { sampleAction } from "../actions/sampleAction";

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
  sampleAction = event => {
    this.props.sampleAction("Hello world");
  };

  render() {
    return (
      <div>
        <pre>{JSON.stringify(this.props)}</pre>
        <button onClick={this.sampleAction}>Testing Redux</button>
      </div>
    );
  }
}

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(SampleComponent);
