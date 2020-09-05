// vim: set ts=2 sts=2 sw=2 et:
//
// This file is part of OpenLifter, simple Powerlifting meet software.
// Copyright (C) 2019 The OpenPowerlifting Project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU Affero General Public License as
// published by the Free Software Foundation, either version 3 of the
// License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU Affero General Public License for more details.
//
// You should have received a copy of the GNU Affero General Public License
// along with this program.  If not, see <https://www.gnu.org/licenses/>.

// The parent component of the Lifting page, contained by the LiftingContainer.
//
// The LiftingTable, LiftingFooter, etc. all share calculated state.
// This class performs the state calculations and communicates that to its
// sub-components via props.

import React from "react";
import { connect } from "react-redux";
import { FormattedMessage } from "react-intl";

import Card from "react-bootstrap/Card";

import LeftCard from "./LeftCard";
import LiftingFooter from "./LiftingFooter";
import LiftingHeader from "./LiftingHeader";
import LiftingTable from "./LiftingTable";
import WeighinsView from "../weighins/WeighinsView";

import ColumnWidth from "./ColumnWidth";

import { getString } from "../../logic/strings";

import styles from "./LiftingView.module.scss";

import { getLiftingOrder, getNextLiftType } from "../../logic/liftingOrder";

import { Entry, Flight, Language, Lift } from "../../types/dataTypes";
import { GlobalState, MeetState, LiftingState } from "../../types/stateTypes";
import { liftToStatusFieldName } from "../../logic/entry";

interface StateProps {
  meet: MeetState;
  lifting: LiftingState;
  flightsOnPlatform: Array<Flight>;
  entriesOnPlatform: ReadonlyArray<Entry>;
  language: Language;
}

type Props = StateProps;

interface InternalState {
  // If true, the LiftingTable is replaced with the Weighins page.
  // This lets the score table change arbitrary rack height and attempt information
  // without removing the current lifter or bar load displays.
  replaceTableWithWeighins: boolean;
  nextFlight: Flight | null;
}

const getEntriesOnPlatform = (day: number, platform: number, entries: ReadonlyArray<Readonly<Entry>>): Entry[] => {
  const entriesOnPlatform = entries.filter((entry) => entry.day === day && entry.platform === platform);

  return entriesOnPlatform;
};

const getEntriesInFlight = (
  day: number,
  platform: number,
  flight: Flight,
  entries: ReadonlyArray<Readonly<Entry>>
): Entry[] => {
  const entriesOnPlatform = getEntriesOnPlatform(day, platform, entries);
  return entriesOnPlatform.filter((entry) => entry.flight === flight);
};

class LiftingView extends React.Component<Props, InternalState> {
  constructor(props: Props) {
    super(props);
    this.toggleReplaceTableWithWeighins = this.toggleReplaceTableWithWeighins.bind(this);
    this.setNextFlight = this.setNextFlight.bind(this);
    this.state = {
      replaceTableWithWeighins: false,
      nextFlight: null,
    };
  }

  toggleReplaceTableWithWeighins = (): void => {
    this.setState({
      replaceTableWithWeighins: !this.state.replaceTableWithWeighins,
    });
  };

  setNextFlight = (nextFlight: Flight | null) => {
    this.setState({
      nextFlight,
    });
  };

  renderNextFlightRegionIfEnabled = (): JSX.Element | null => {
    if (!this.state.nextFlight) {
      return null;
    }

    const entriesInNextFlight = getEntriesInFlight(
      this.props.lifting.day,
      this.props.lifting.platform,
      this.state.nextFlight,
      this.props.entriesOnPlatform
    );

    const fieldStatus = liftToStatusFieldName(this.props.lifting.lift);
    let nextLift = this.props.lifting.lift;
    // If the current flight is doing squats for example, we should check if the next flight has already done squats, and therefore will be benching
    if (entriesInNextFlight.length) {
      const firstEntry = entriesInNextFlight[0];
      // If the first person in the next flight has already had an attempt at the current lift, try move them on to the next lift type.
      if (firstEntry[fieldStatus][0] !== 0) {
        nextLift = getNextLiftType(this.props.lifting.lift);
      }
    }

    const now = getLiftingOrder(entriesInNextFlight, nextLift, null, null);
    return (
      <div>
        {/* TODO: Tidy this up */}
        <h3 className={styles.nextLifterHeader}>
          <FormattedMessage
            id="lifting.next-flight"
            defaultMessage="Next Flight - {nextFlight}"
            values={{
              nextFlight: this.state.nextFlight,
            }}
          />
        </h3>
        <LiftingTable
          attemptOneIndexed={now.attemptOneIndexed}
          orderedEntries={now.orderedEntries}
          currentEntryId={null}
          isPrimaryTable={false}
          lift={nextLift}
          tableId="Next-Flight-Table"
        />
      </div>
    );
  };

  render() {
    const { lift, overrideEntryId, overrideAttempt, day, platform, flight } = this.props.lifting;
    const entriesInFlight = getEntriesInFlight(day, platform, flight, this.props.entriesOnPlatform);
    const now = getLiftingOrder(entriesInFlight, lift, overrideAttempt, overrideEntryId);

    let rightElement = null;
    if (this.state.replaceTableWithWeighins === false) {
      rightElement = (
        <div>
          <LiftingTable
            attemptOneIndexed={now.attemptOneIndexed}
            orderedEntries={now.orderedEntries}
            currentEntryId={now.currentEntryId}
            isPrimaryTable={true}
            lift={this.props.lifting.lift}
            tableId={"Main-Lifting-Table"}
          />
          {this.renderNextFlightRegionIfEnabled()}
        </div>
      );
    } else {
      rightElement = (
        <WeighinsView day={this.props.lifting.day} platform={this.props.lifting.platform} inLiftingPage={true} />
      );
    }

    return (
      <div>
        <Card style={{ margin: "12px 20px" }}>
          <Card.Body>
            <div style={{ width: "160px" }}>
              <ColumnWidth
                label={getString("lifting.division-column-width-label", this.props.language)}
                fieldName="columnDivisionWidthPx"
              />
            </div>
            <h3>
              <FormattedMessage
                id="lifting.garish-instructions"
                defaultMessage="To fit to the screen, zoom the browser in or out and then press Toggle Fullscreen."
              />
            </h3>
          </Card.Body>
        </Card>
        <div id="liftingView" className={styles.liftingView}>
          <LiftingHeader
            attemptOneIndexed={now.attemptOneIndexed}
            orderedEntries={now.orderedEntries}
            currentEntryId={now.currentEntryId}
          />

          <div className={styles.middleParentContainer}>
            <div className={styles.leftCardContainer}>
              <LeftCard
                attemptOneIndexed={now.attemptOneIndexed}
                orderedEntries={now.orderedEntries}
                currentEntryId={now.currentEntryId}
                nextEntryId={now.nextEntryId}
                nextAttemptOneIndexed={now.nextAttemptOneIndexed}
              />
            </div>

            <div className={styles.rightCardContainer}>{rightElement}</div>
          </div>

          <LiftingFooter
            attemptOneIndexed={now.attemptOneIndexed}
            orderedEntries={now.orderedEntries}
            currentEntryId={now.currentEntryId}
            flightsOnPlatform={this.props.flightsOnPlatform}
            nextFlight={this.state.nextFlight}
            toggleReplaceTableWithWeighins={this.toggleReplaceTableWithWeighins}
            setNextFlight={this.setNextFlight}
          />
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state: GlobalState): StateProps => {
  const day = state.lifting.day;
  const platform = state.lifting.platform;

  // Only receive entries that are in the currently-lifting group.
  const entriesOnPlatform = getEntriesOnPlatform(day, platform, state.registration.entries);

  // Determine available flights from the entries themselves.
  const flightsOnPlatform: Array<Flight> = [];
  for (let i = 0; i < entriesOnPlatform.length; i++) {
    const entry = entriesOnPlatform[i];
    if (flightsOnPlatform.indexOf(entry.flight) === -1) {
      flightsOnPlatform.push(entry.flight);
    }
  }
  flightsOnPlatform.sort();

  return {
    meet: state.meet,
    lifting: state.lifting,
    flightsOnPlatform,
    entriesOnPlatform: entriesOnPlatform,
    language: state.language,
  };
};

export default connect(mapStateToProps)(LiftingView);
