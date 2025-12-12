import React, { useState } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import HostApp from './pages/Host/HostApp';
import PlayerApp from './pages/Player/PlayerApp';
import CreateQuiz from './pages/Host/CreateQuiz';
import QuizLibrary from './pages/Host/QuizLibrary';
import { Toaster } from 'react-hot-toast';

export default function App() {
  return (
    <>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/library" element={<QuizLibrary />} />
          <Route path="/create" element={<CreateQuiz />} />
          <Route path="/host" element={<HostApp />} />
          <Route path="/play" element={<PlayerApp />} />
        </Routes>
      </HashRouter>
      <Toaster position="top-center" />
    </>
  );
}