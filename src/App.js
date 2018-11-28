// vim: set ts=2 sts=2 sw=2 et:

import React, { Component } from "react";
import "./App.css";
import SampleComponent from "./components/SampleComponent";

class App extends Component {
  render() {
    return (
      <div>
        <div> Hello World</div>
        <SampleComponent />
      </div>
    );
  }
}

export default App;
