// vim: set ts=2 sts=2 sw=2 et:

import React, { Component } from "react";
import { Provider } from "react-redux";
import configureStore from "./store";
import "./App.css";
import SampleComponent from "./components/SampleComponent";
import { BrowserRouter as Router, Route, Switch, Link } from "react-router-dom";

class App extends Component {
  render() {
    return (
      // Provider is a React component from the react-redux library.
      // Its purpose is to "provide" the given store to its child components.
      // Because the Provider wraps the whole App here, the store is global state.
      <div>
        <Provider store={configureStore()}>
          <Router>
            <Switch>
              <Route
                path="/test"
                component={() => {
                  return <Link to="/">Go Back</Link>;
                }}
              />
              <Route path="/" component={SampleComponent} />
            </Switch>
          </Router>
        </Provider>
      </div>
    );
  }
}

export default App;
