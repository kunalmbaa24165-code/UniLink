import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, User } from "lucide-react";

import { type Screen } from "@/App";

interface BottomNavProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export default function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  const navItems = [
    {
      screen: 'discovery',
      icon: Heart,
      label: 'Discover',
      badge: null,
    },
    {
      screen: 'matches',
      icon: MessageCircle,
      label: 'Matches',
      badge: 3, // This would come from actual data
    },
    {
      screen: 'profile',
      icon: User,
      label: 'Profile',
      badge: null,
    },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-4 py-2">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.screen;
          
          return (
            <Button
              key={item.screen}
              variant="ghost"
              onClick={() => onNavigate(item.screen as Screen)}
              className={`flex flex-col items-center space-y-1 p-2 transition-colors ${
                isActive ? 'text-primary' : 'text-gray-500 hover:text-primary'
              }`}
            >
              <div className="relative">
                <Icon 
                  className="w-6 h-6" 
                  fill={isActive || item.screen === 'discovery' ? 'currentColor' : 'none'}
                />
                {/* Notification badge */}
                {item.badge && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">{item.badge}</span>
                  </div>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
