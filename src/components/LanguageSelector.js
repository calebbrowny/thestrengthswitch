// vim: set ts=2 sts=2 sw=2 et:

import React from "react";
import { connect } from "react-redux";
import PropTypes from "prop-types";
import { changeLanguage } from "../actions/languageActions";

// Allows react component to subscribe to redux state updates
const mapStateToProps = state => ({
  ...state
});

const mapDispatchToProps = dispatch => {
  return {
    changeLanguage: lang => dispatch(changeLanguage(lang))
  };
};

class LanguageSelector extends React.Component {
  render() {
    return <div>Select a language:</div>;
  }
}

LanguageSelector.propTypes = {
  languageAction: PropTypes.func,
  languageReducer: PropTypes.shape({
    result: PropTypes.string
  })
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(LanguageSelector);
