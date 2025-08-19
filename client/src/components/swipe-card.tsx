import { useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { MapPin, Shield } from "lucide-react";
import { useSwipe } from "@/hooks/use-swipe";

interface User {
  id: string;
  fullName: string;
  age?: number;
  institution: string;
  program: string;
  bio?: string;
  location?: string;
  profileImages: string[];
  interests: string[];
}

interface SwipeCardProps {
  user: User;
  isTop: boolean;
  onSwipe: (action: 'like' | 'pass' | 'super_like') => void;
  style?: React.CSSProperties;
}

export default function SwipeCard({ user, isTop, onSwipe, style }: SwipeCardProps) {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const [showLikeIndicator, setShowLikeIndicator] = useState(false);
  const [showPassIndicator, setShowPassIndicator] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const { handleStart, handleMove, handleEnd } = useSwipe({
    onSwipeLeft: () => onSwipe('pass'),
    onSwipeRight: () => onSwipe('like'),
    onSwipeUpdate: (deltaX) => {
      if (!isTop) return;
      
      // Show/hide indicators based on swipe direction
      if (deltaX > 50) {
        setShowLikeIndicator(true);
        setShowPassIndicator(false);
      } else if (deltaX < -50) {
        setShowPassIndicator(true);
        setShowLikeIndicator(false);
      } else {
        setShowLikeIndicator(false);
        setShowPassIndicator(false);
      }
    },
    onSwipeEnd: () => {
      setShowLikeIndicator(false);
      setShowPassIndicator(false);
    },
  });

  const profileImage = user.profileImages?.[currentPhotoIndex] || 
    `https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=600&h=800&fit=crop&crop=face`;

  const handlePhotoNavigation = (e: React.MouseEvent, direction: 'prev' | 'next') => {
    e.stopPropagation();
    if (direction === 'next' && currentPhotoIndex < (user.profileImages?.length || 1) - 1) {
      setCurrentPhotoIndex(prev => prev + 1);
    } else if (direction === 'prev' && currentPhotoIndex > 0) {
      setCurrentPhotoIndex(prev => prev - 1);
    }
  };

  return (
    <div
      ref={cardRef}
      className={`swipe-card absolute inset-0 bg-white rounded-2xl shadow-xl overflow-hidden ${isTop ? 'cursor-grab active:cursor-grabbing' : ''}`}
      style={style}
      onMouseDown={isTop ? handleStart : undefined}
      onTouchStart={isTop ? handleStart : undefined}
      onMouseMove={isTop ? handleMove : undefined}
      onTouchMove={isTop ? handleMove : undefined}
      onMouseUp={isTop ? handleEnd : undefined}
      onTouchEnd={isTop ? handleEnd : undefined}
    >
      {/* Profile Image */}
      <div 
        className="relative h-2/3 bg-gradient-to-b from-gray-100 to-gray-200"
        style={{ 
          backgroundImage: `url(${profileImage})`, 
          backgroundSize: 'cover', 
          backgroundPosition: 'center' 
        }}
      >
        {/* Verification Badge */}
        <div className="absolute top-4 right-4 bg-secondary text-white px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
          <Shield className="w-3 h-3" />
          <span>Verified</span>
        </div>

        {/* Swipe Action Indicators */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          {/* Like Indicator */}
          {showLikeIndicator && (
            <div className="bg-green-500 text-white px-6 py-3 rounded-2xl font-bold text-lg opacity-90 transform rotate-12">
              LIKE
            </div>
          )}
          {/* Pass Indicator */}
          {showPassIndicator && (
            <div className="bg-red-500 text-white px-6 py-3 rounded-2xl font-bold text-lg opacity-90 transform -rotate-12">
              PASS
            </div>
          )}
        </div>

        {/* Photo Navigation Areas */}
        <div className="absolute inset-0 flex">
          <div 
            className="w-1/2 h-full cursor-pointer"
            onClick={(e) => handlePhotoNavigation(e, 'prev')}
          />
          <div 
            className="w-1/2 h-full cursor-pointer"
            onClick={(e) => handlePhotoNavigation(e, 'next')}
          />
        </div>

        {/* Photo Navigation Dots */}
        {user.profileImages && user.profileImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
            {user.profileImages.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentPhotoIndex ? 'bg-white opacity-100' : 'bg-white opacity-50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Profile Info */}
      <div className="p-6 h-1/3 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-2xl font-bold text-gray-900">{user.fullName}</h3>
            {user.age && (
              <span className="text-lg text-gray-500">{user.age}</span>
            )}
          </div>
          
          {user.location && (
            <div className="flex items-center text-gray-500 mb-2">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm">{user.location}</span>
            </div>
          )}

          <div className="space-y-1">
            <div className="flex items-center">
              <span className="text-sm font-medium text-gray-900">{user.program}</span>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-500">{user.institution}</span>
            </div>
          </div>
        </div>

        {/* Quick Info Tags */}
        {user.interests && user.interests.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {user.interests.slice(0, 3).map((interest, index) => (
              <Badge
                key={index}
                variant="secondary"
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                {interest}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
