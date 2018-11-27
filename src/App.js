import React, { Component } from "react";
import { connect } from "react-redux";
import logo from "./logo.svg";
import "./App.css";
import { sampleAction } from "./actions/sampleAction";

// Allows react component to subscribe to redux state updates
const mapStateToProps = state => ({
  ...state
});

// Allow react component to dispatch actions
const mapDispatchToProps = dispatch => ({
  sampleAction: () => dispatch(sampleAction())
});

class App extends Component {
  sampleAction = event => {
    this.props.sampleAction();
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
)(App);
