import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }      from './context/AuthContext';
import { EmergencyProvider } from './context/EmergencyContext';
import Home      from './pages/Home';
import MapPage   from './pages/Map';
import Profile   from './pages/Profile';
import Alerts    from './pages/Alerts';
import Emergency from './pages/Emergency';
import FakeCall  from './pages/FakeCall';
import SafeWalk  from './pages/SafeWalk';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <EmergencyProvider>
          <Routes>
            <Route path="/"           element={<Home/>}      />
            <Route path="/map"        element={<MapPage/>}   />
            <Route path="/profile"    element={<Profile/>}   />
            <Route path="/alerts"     element={<Alerts/>}    />
            <Route path="/emergency"  element={<Emergency/>} />
            <Route path="/fake-call"  element={<FakeCall/>}  />
            <Route path="/safewalk"   element={<SafeWalk/>}  />
            <Route path="*"           element={<Navigate to="/"/>} />
          </Routes>
        </EmergencyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
