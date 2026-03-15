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

import React from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import OpenLifterIntlProvider from "./components/translations/OpenLifterIntlProvider";

import RootContainer from "./containers/RootContainer";
import MeetSetupContainer from "./containers/MeetSetupContainer";
import RegistrationContainer from "./containers/RegistrationContainer";
import WeighinsContainer from "./containers/WeighinsContainer";
import LiftingContainer from "./containers/LiftingContainer";
import FlightOrderContainer from "./containers/FlightOrderContainer";
import ResultsContainer from "./containers/ResultsContainer";
import DebugContainer from "./containers/DebugContainer";
import AboutContainer from "./containers/AboutContainer";
import Navigation from "./components/Navigation";

import Director from "./pages/Director";
import Judge from "./pages/Judge";
import Scoreboard from "./pages/Scoreboard";
import MeetsList from "./pages/MeetsList";
import CreateMeet from "./pages/CreateMeet";
import OverlayAttempt from "./pages/overlays/OverlayAttempt";
import OverlayScoreboard from "./pages/overlays/OverlayScoreboard";
import OverlayResults from "./pages/overlays/OverlayResults";
import PasswordGate from "./components/PasswordGate";
import { useParams } from "react-router-dom";

import configureStore from "./store";

import { getDefaultLanguage } from "./logic/strings";

// Password-gated director page
const DirectorWithGate: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>();
  return (
    <PasswordGate meetId={meetId ?? ""}>
      <Director />
    </PasswordGate>
  );
};

// Password-gated judge page
const JudgeWithGate: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>();
  return (
    <PasswordGate meetId={meetId ?? ""}>
      <Judge />
    </PasswordGate>
  );
};

// Routes that include the Navigation bar
const AppWithNav: React.FC = () => (
  <div>
    <Navigation />
    <Routes>
      <Route path="/" element={<MeetsList />} />
      <Route path="/meets/new" element={<CreateMeet />} />
      <Route path="/meet-setup" element={<MeetSetupContainer />} />
      <Route path="/registration" element={<RegistrationContainer />} />
      <Route path="/weigh-ins" element={<WeighinsContainer />} />
      <Route path="/flight-order" element={<FlightOrderContainer />} />
      <Route path="/lifting" element={<LiftingContainer />} />
      <Route path="/results" element={<ResultsContainer />} />
      <Route path="/debug" element={<DebugContainer />} />
      <Route path="/about" element={<AboutContainer />} />
      <Route path="/meet/:meetId/director" element={<DirectorWithGate />} />
      <Route path="/meet/:meetId/scoreboard" element={<Scoreboard />} />
    </Routes>
  </div>
);

class App extends React.Component {
  render() {
    const { store, persistor } = configureStore({ language: getDefaultLanguage() });

    return (
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <OpenLifterIntlProvider>
            <BrowserRouter basename={import.meta.env.VITE_ROUTER_BASENAME}>
              <Routes>
                {/* Overlay routes — no navigation, transparent background */}
                <Route path="/overlay/:meetId/attempt" element={<OverlayAttempt />} />
                <Route path="/overlay/:meetId/scoreboard" element={<OverlayScoreboard />} />
                <Route path="/overlay/:meetId/results" element={<OverlayResults />} />
                {/* Judge PWA routes — no navigation, full-screen, password-gated */}
                <Route path="/judge/:meetId/:position" element={<JudgeWithGate />} />
                {/* All other routes include the Navigation bar */}
                <Route path="/*" element={<AppWithNav />} />
              </Routes>
            </BrowserRouter>
          </OpenLifterIntlProvider>
        </PersistGate>
      </Provider>
    );
  }
}

export default App;
