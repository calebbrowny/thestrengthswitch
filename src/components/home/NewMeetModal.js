// vim: set ts=2 sts=2 sw=2 et:
//
// The confirmation modal that will popup when the user goes to click New Meet on the home page

import React from "react";
import { Modal, Button } from "react-bootstrap";
import PropTypes from "prop-types";

class NewMeetModal extends React.Component {
  render() {
    return (
      <Modal show={this.props.show} onHide={this.props.close}>
        <Modal.Header closeButton>
          <Modal.Title>Modal heading</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <h4>Text in a modal</h4>
          <p>Duis mollis, est non commodo luctus, nisi erat porttitor ligula.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={this.props.close}>Close</Button>
        </Modal.Footer>
      </Modal>
    );
  }
}

NewMeetModal.defaultProps = {
  show: false
};

NewMeetModal.propTypes = {
  show: PropTypes.bool,
  close: PropTypes.func.isRequired
};

export default NewMeetModal;
