import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

interface Match {
  id: string;
  otherUser: {
    id: string;
    fullName: string;
    profileImages: string[];
    institution: string;
  };
  lastMessage?: {
    content: string;
    createdAt: string;
  };
  createdAt: string;
}

import { type Screen } from "@/App";

interface MatchesPageProps {
  onNavigate: (screen: Screen) => void;
}

export default function MatchesPage({ onNavigate }: MatchesPageProps) {
  const { data: matches = [], isLoading } = useQuery<Match[]>({
    queryKey: ['/api/matches'],
    refetchOnWindowFocus: false,
  });

  const newMatches = matches.filter((match: Match) => !match.lastMessage);
  const conversationMatches = matches.filter((match: Match) => match.lastMessage);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "now";
    if (diffInHours < 24) return `${diffInHours}h`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d`;
    return `${Math.floor(diffInHours / 168)}w`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading your matches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="px-4 py-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900">Matches</h1>
        <p className="text-gray-500 text-sm mt-1">
          You have {newMatches.length} new {newMatches.length === 1 ? 'match' : 'matches'}
        </p>
      </div>

      {/* New Matches */}
      {newMatches.length > 0 && (
        <div className="p-4">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            New Matches
          </h2>
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {newMatches.map((match: Match) => (
              <div
                key={match.id}
                className="flex-shrink-0 text-center cursor-pointer"
                onClick={() => {
                  sessionStorage.setItem('activeMatchId', match.id);
                  sessionStorage.setItem('activeMatchUser', JSON.stringify(match.otherUser));
                  onNavigate('chat');
                }}
              >
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent p-1 mb-2">
                  <div 
                    className="w-full h-full rounded-full bg-cover bg-center"
                    style={{
                      backgroundImage: match.otherUser.profileImages?.[0] 
                        ? `url(${match.otherUser.profileImages[0]})` 
                        : `url(https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop&crop=face)`
                    }}
                  />
                </div>
                <p className="text-xs font-medium text-gray-900">
                  {match.otherUser.fullName.split(' ')[0]}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Matches */}
      <div className="p-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Messages
        </h2>
        
        {conversationMatches.length === 0 ? (
          <div className="text-center py-8">
            <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No conversations yet</h3>
            <p className="text-gray-500 text-sm">
              Start a conversation with your new matches!
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {conversationMatches.map((match: Match) => (
              <div
                key={match.id}
                className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors"
                onClick={() => {
                  sessionStorage.setItem('activeMatchId', match.id);
                  sessionStorage.setItem('activeMatchUser', JSON.stringify(match.otherUser));
                  onNavigate('chat');
                }}
              >
                <div 
                  className="w-16 h-16 rounded-full bg-cover bg-center flex-shrink-0"
                  style={{
                    backgroundImage: match.otherUser.profileImages?.[0] 
                      ? `url(${match.otherUser.profileImages[0]})` 
                      : `url(https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=200&h=200&fit=crop&crop=face)`
                  }}
                />
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {match.otherUser.fullName}
                    </h3>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                      {match.lastMessage ? formatTime(match.lastMessage.createdAt) : formatTime(match.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 truncate">
                    {match.lastMessage?.content || "Say hello! 👋"}
                  </p>
                </div>

                {!match.lastMessage && (
                  <div className="w-3 h-3 bg-primary rounded-full flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
