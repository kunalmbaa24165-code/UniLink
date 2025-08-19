import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Shield, MapPin, Settings, X, Heart, Star } from "lucide-react";
import SwipeCard from "@/components/swipe-card";
import { useToast } from "@/hooks/use-toast";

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

interface DiscoveryPageProps {
  onNavigate: (screen: string) => void;
  onMatch: (user: User) => void;
}

export default function DiscoveryPage({ onNavigate, onMatch }: DiscoveryPageProps) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const { toast } = useToast();

  const { data: users = [], isLoading, refetch } = useQuery({
    queryKey: ['/api/discovery'],
    refetchOnWindowFocus: false,
  });

  const handleSwipe = async (action: 'like' | 'pass' | 'super_like') => {
    if (!users[currentCardIndex]) return;

    const targetUser = users[currentCardIndex];
    
    try {
      const response = await fetch('/api/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: targetUser.id,
          action,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        if (result.isMatch) {
          onMatch(targetUser);
        }
        setCurrentCardIndex(prev => prev + 1);
      } else {
        toast({
          title: "Error",
          description: "Failed to process swipe. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error", 
        description: "Network error. Please check your connection.",
        variant: "destructive",
      });
    }
  };

  const currentUser = users[currentCardIndex];
  const nextUser = users[currentCardIndex + 1];
  const hasMoreUsers = currentCardIndex < users.length;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Finding amazing people for you...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white px-4 py-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Discover</h1>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 text-gray-500 hover:text-primary"
          >
            <MapPin className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 text-gray-500 hover:text-primary"
          >
            <Settings className="w-6 h-6" />
          </Button>
        </div>
      </div>

      {/* Card Stack */}
      <div className="relative px-4 py-6 flex-1" style={{ height: "calc(100vh - 160px)" }}>
        {hasMoreUsers ? (
          <>
            {/* Next card (behind) */}
            {nextUser && (
              <SwipeCard
                user={nextUser}
                isTop={false}
                onSwipe={() => {}}
                style={{ zIndex: 9, transform: "scale(0.95)" }}
              />
            )}
            
            {/* Current card (top) */}
            <SwipeCard
              user={currentUser}
              isTop={true}
              onSwipe={handleSwipe}
              style={{ zIndex: 10 }}
            />
          </>
        ) : (
          // No more profiles
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center px-6">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No more profiles</h3>
              <p className="text-gray-500 text-sm mb-4">Check back later for new connections</p>
              <Button
                onClick={() => refetch()}
                className="px-6 py-2 bg-primary text-white rounded-full font-medium"
              >
                Refresh
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Swipe Action Buttons */}
      {hasMoreUsers && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex space-x-6">
          {/* Pass Button */}
          <Button
            onClick={() => handleSwipe('pass')}
            className="w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border-2 border-red-100"
          >
            <X className="w-7 h-7 text-red-500" />
          </Button>

          {/* Super Like Button */}
          <Button
            onClick={() => handleSwipe('super_like')}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border-2 border-blue-100"
          >
            <Star className="w-6 h-6 text-secondary" fill="currentColor" />
          </Button>

          {/* Like Button */}
          <Button
            onClick={() => handleSwipe('like')}
            className="w-14 h-14 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform border-2 border-green-100"
          >
            <Heart className="w-7 h-7 text-green-500" fill="currentColor" />
          </Button>
        </div>
      )}
    </div>
  );
}
