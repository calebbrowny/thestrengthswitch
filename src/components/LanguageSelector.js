// vim: set ts=2 sts=2 sw=2 et:

import React from "react";
import { connect } from "react-redux";
import PropTypes from "prop-types";
import { changeLanguage } from "../actions/languageActions";
import Select from "react-select";

// Allows react component to subscribe to redux state updates
const mapStateToProps = state => ({
  ...state
});

const mapDispatchToProps = dispatch => {
  return {
    changeLanguage: item => dispatch(changeLanguage(item.value))
  };
};

// Can we get these from the i18n lib somehow?
const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "eo", label: "Esperanto" }
];

class LanguageSelector extends React.Component {
  // Default selectedLanguage to en
  // Eventually I think we can remove this component state entirely and just use redux?
  state = {
    selectedLanguage: languages[0]
  };
  // Set the selected language (for display) and call the changeLanguage reducer
  handleChange = selectedLanguage => {
    this.setState({ selectedLanguage });
    this.props.changeLanguage(selectedLanguage);
  };
  render() {
    const { selectedLanguage } = this.state;
    return (
      <div>
        <div>Select a language:</div>
        <Select value={selectedLanguage} onChange={this.handleChange} options={languages} />
      </div>
    );
  }
}

LanguageSelector.propTypes = {
  changeLanguage: PropTypes.func
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(LanguageSelector);
