import * as React from "react";
import { IntlProvider } from "react-intl";
import PropTypes from "prop-types";
import translations from "../../i18n/locales";

class OpenLifterIntlProvider extends React.Component {
  render() {
    // TODO: Get locale and messages dynamically from somewhere
    const loc = "en";
    const messages = translations[loc];
    return (
      <IntlProvider locale={loc} key={loc} messages={messages}>
        {this.props.children}
      </IntlProvider>
    );
  }
}

OpenLifterIntlProvider.propTypes = {
  rootStore: PropTypes.object.isRequired,
  children: PropTypes.object.isRequired
};

export default OpenLifterIntlProvider;
