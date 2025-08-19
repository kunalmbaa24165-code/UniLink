import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import { type User } from "@shared/schema";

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
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showMatchPopup, setShowMatchPopup] = useState(false);
  const [matchedUser, setMatchedUser] = useState<User | null>(null);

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
                  onNavigate={(screen: Screen) => setCurrentScreen(screen)}
                  onUserLogin={(user: User) => setCurrentUser(user)}
                />
              )}
              {currentScreen === 'register' && (
                <RegisterPage onNavigate={(screen: Screen) => setCurrentScreen(screen)} />
              )}
              {currentScreen === 'verification' && (
                <VerificationPage 
                  onNavigate={(screen: Screen) => setCurrentScreen(screen)}
                  onUserLogin={(user: User) => setCurrentUser(user)}
                />
              )}
              {currentScreen === 'discovery' && (
                <DiscoveryPage 
                  onNavigate={(screen: Screen) => setCurrentScreen(screen)}
                  onMatch={(user: User) => {
                    setMatchedUser(user);
                    setShowMatchPopup(true);
                  }}
                />
              )}
              {currentScreen === 'matches' && (
                <MatchesPage onNavigate={(screen: Screen) => setCurrentScreen(screen)} />
              )}
              {currentScreen === 'profile' && (
                <ProfilePage 
                  currentUser={currentUser}
                  onUserUpdate={(user: User) => setCurrentUser(user)}
                  onNavigate={(screen: Screen) => setCurrentScreen(screen)}
                />
              )}
              {currentScreen === 'chat' && (
                <ChatPage onNavigate={(screen: Screen) => setCurrentScreen(screen)} />
              )}
            </Route>
            <Route component={NotFound} />
          </Switch>

          {showMainApp && <BottomNav currentScreen={currentScreen} onNavigate={(screen: Screen) => setCurrentScreen(screen)} />}
          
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
