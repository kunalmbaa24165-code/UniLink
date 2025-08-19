import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";

import AuthPage from "@/pages/auth";
import RegisterPage from "@/pages/register";
import VerificationPage from "@/pages/verification";
import DiscoveryPage from "@/pages/discovery";
import MatchesPage from "@/pages/matches";
import ProfilePage from "@/pages/profile";
import ChatPage from "@/pages/chat";
import BottomNav from "@/components/bottom-nav";
import MatchPopup from "@/components/match-popup";
import NotFound from "@/pages/not-found";

export type Screen = 'auth' | 'register' | 'verification' | 'discovery' | 'matches' | 'profile' | 'chat';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('auth');
  const [currentUser, setCurrentUser] = useState(null);
  const [showMatchPopup, setShowMatchPopup] = useState(false);
  const [matchedUser, setMatchedUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in on app start
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const user = await response.json();
          setCurrentUser(user);
          setCurrentScreen('discovery');
        }
      } catch (error) {
        console.log('Not authenticated');
      }
    };
    checkAuth();
  }, []);

  const showMainApp = ['discovery', 'matches', 'profile', 'chat'].includes(currentScreen);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="max-w-md mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
          <Switch>
            <Route path="/">
              {currentScreen === 'auth' && (
                <AuthPage 
                  onNavigate={setCurrentScreen}
                  onUserLogin={setCurrentUser}
                />
              )}
              {currentScreen === 'register' && (
                <RegisterPage onNavigate={setCurrentScreen} />
              )}
              {currentScreen === 'verification' && (
                <VerificationPage 
                  onNavigate={setCurrentScreen}
                  onUserLogin={setCurrentUser}
                />
              )}
              {currentScreen === 'discovery' && (
                <DiscoveryPage 
                  onNavigate={setCurrentScreen}
                  onMatch={(user) => {
                    setMatchedUser(user);
                    setShowMatchPopup(true);
                  }}
                />
              )}
              {currentScreen === 'matches' && (
                <MatchesPage onNavigate={setCurrentScreen} />
              )}
              {currentScreen === 'profile' && (
                <ProfilePage 
                  currentUser={currentUser}
                  onUserUpdate={setCurrentUser}
                  onNavigate={setCurrentScreen}
                />
              )}
              {currentScreen === 'chat' && (
                <ChatPage onNavigate={setCurrentScreen} />
              )}
            </Route>
            <Route component={NotFound} />
          </Switch>

          {showMainApp && <BottomNav currentScreen={currentScreen} onNavigate={setCurrentScreen} />}
          
          {showMatchPopup && (
            <MatchPopup 
              matchedUser={matchedUser}
              onClose={() => setShowMatchPopup(false)}
              onStartChat={() => {
                setShowMatchPopup(false);
                setCurrentScreen('chat');
              }}
            />
          )}
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
