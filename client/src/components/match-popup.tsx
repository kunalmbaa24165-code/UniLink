import { Button } from "@/components/ui/button";
import { Heart, X } from "lucide-react";

interface User {
  id: string;
  fullName: string;
  profileImages: string[];
}

interface MatchPopupProps {
  matchedUser: User | null;
  onClose: () => void;
  onStartChat: () => void;
}

export default function MatchPopup({ matchedUser, onClose, onStartChat }: MatchPopupProps) {
  if (!matchedUser) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-3xl p-8 m-4 text-center max-w-sm w-full animate-card-enter">
        {/* Celebration Animation */}
        <div className="relative mb-6">
          <div className="w-24 h-24 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-12 h-12 text-white" fill="currentColor" />
          </div>
          {/* Floating hearts animation */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 space-y-2">
            <div className="text-red-500 text-lg animate-float">💕</div>
            <div className="text-pink-500 text-sm animate-float" style={{ animationDelay: '0.5s' }}>💖</div>
            <div className="text-red-400 text-lg animate-float" style={{ animationDelay: '1s' }}>❤️</div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">It's a Match!</h2>
        <p className="text-gray-500 mb-6">
          You and <span className="font-semibold text-primary">{matchedUser.fullName.split(' ')[0]}</span> liked each other
        </p>

        {/* Profile Preview */}
        <div className="flex justify-center space-x-4 mb-6">
          {/* Current user photo placeholder */}
          <div 
            className="w-16 h-16 rounded-full bg-cover bg-center border-4 border-primary"
            style={{ 
              backgroundImage: `url(https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face)` 
            }}
          />
          
          {/* Match photo */}
          <div 
            className="w-16 h-16 rounded-full bg-cover bg-center border-4 border-accent"
            style={{ 
              backgroundImage: matchedUser.profileImages?.[0] 
                ? `url(${matchedUser.profileImages[0]})` 
                : `url(https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face)`
            }}
          />
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={onStartChat}
            className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all"
          >
            Send Message
          </Button>
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full border-2 border-gray-200 text-gray-500 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all"
          >
            Keep Swiping
          </Button>
        </div>
      </div>
    </div>
  );
}
