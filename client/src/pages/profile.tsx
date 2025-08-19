import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Edit3, 
  Camera, 
  Plus, 
  Settings, 
  Shield, 
  LogOut,
  MapPin,
  GraduationCap,
  Building
} from "lucide-react";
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

interface ProfilePageProps {
  currentUser: User | null;
  onUserUpdate: (user: User) => void;
  onNavigate: (screen: string) => void;
}

export default function ProfilePage({ currentUser, onUserUpdate, onNavigate }: ProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      fullName: currentUser?.fullName || "",
      age: currentUser?.age || "",
      bio: currentUser?.bio || "",
      location: currentUser?.location || "",
      interests: currentUser?.interests?.join(", ") || "",
    },
  });

  const handleSaveProfile = async (data: any) => {
    try {
      const updateData = {
        ...data,
        age: data.age ? parseInt(data.age) : undefined,
        interests: data.interests ? data.interests.split(",").map((i: string) => i.trim()).filter(Boolean) : [],
      };

      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        onUserUpdate(updatedUser);
        setIsEditing(false);
        toast({
          title: "Profile updated",
          description: "Your changes have been saved successfully.",
        });
      } else {
        throw new Error("Failed to update profile");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="min-h-screen bg-white">
        {/* Header */}
        <div className="px-4 py-6 border-b border-gray-100 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2"
            >
              Cancel
            </Button>
            <Button
              onClick={form.handleSubmit(handleSaveProfile)}
              className="px-4 py-2 bg-primary text-white"
            >
              Save
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              {...form.register("fullName")}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              {...form.register("age")}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              {...form.register("location")}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="bio">About</Label>
            <Textarea
              id="bio"
              {...form.register("bio")}
              className="mt-1"
              rows={4}
              placeholder="Tell others about yourself..."
            />
          </div>

          <div>
            <Label htmlFor="interests">Interests (comma separated)</Label>
            <Input
              id="interests"
              {...form.register("interests")}
              className="mt-1"
              placeholder="e.g. Cricket, Reading, Travel"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="px-4 py-6 border-b border-gray-100 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        <Button
          variant="ghost"
          onClick={() => setIsEditing(true)}
          className="text-gray-500 hover:text-primary"
        >
          <Edit3 className="w-6 h-6" />
        </Button>
      </div>

      <div className="p-6">
        {/* Profile Photos */}
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-4 mb-4">
            {/* Main profile photo */}
            <div 
              className="col-span-2 aspect-square rounded-2xl bg-cover bg-center relative"
              style={{
                backgroundImage: currentUser.profileImages?.[0] 
                  ? `url(${currentUser.profileImages[0]})` 
                  : `url(https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=600&fit=crop&crop=face)`
              }}
            >
              <Button
                className="absolute bottom-4 right-4 w-10 h-10 bg-white rounded-full shadow-lg"
                size="sm"
              >
                <Camera className="w-5 h-5 text-gray-900" />
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            {/* Additional photo slots */}
            <div 
              className="aspect-square rounded-xl bg-cover bg-center"
              style={{
                backgroundImage: currentUser.profileImages?.[1] 
                  ? `url(${currentUser.profileImages[1]})` 
                  : `url(https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop&crop=face)`
              }}
            />
            
            <div 
              className="aspect-square rounded-xl bg-cover bg-center"
              style={{
                backgroundImage: currentUser.profileImages?.[2] 
                  ? `url(${currentUser.profileImages[2]})` 
                  : `url(https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop&crop=face)`
              }}
            />
            
            {/* Add photo placeholder */}
            <div className="aspect-square rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="space-y-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{currentUser.fullName}</h2>
            {currentUser.age && (
              <p className="text-gray-500">{currentUser.age} years old</p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center">
              <Building className="w-5 h-5 text-gray-500 mr-3" />
              <span className="text-gray-900">{currentUser.institution}</span>
            </div>
            <div className="flex items-center">
              <GraduationCap className="w-5 h-5 text-gray-500 mr-3" />
              <span className="text-gray-900">{currentUser.program}</span>
            </div>
            {currentUser.location && (
              <div className="flex items-center">
                <MapPin className="w-5 h-5 text-gray-500 mr-3" />
                <span className="text-gray-900">{currentUser.location}</span>
              </div>
            )}
          </div>
        </div>

        {/* About Section */}
        {currentUser.bio && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">About</h3>
            <p className="text-gray-600 leading-relaxed">{currentUser.bio}</p>
          </div>
        )}

        {/* Interests */}
        {currentUser.interests && currentUser.interests.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Interests</h3>
            <div className="flex flex-wrap gap-2">
              {currentUser.interests.map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-2 bg-primary bg-opacity-10 text-primary text-sm rounded-full"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Account Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
          
          <div className="space-y-3">
            <Button
              variant="ghost"
              onClick={() => setIsEditing(true)}
              className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-xl"
            >
              <div className="flex items-center">
                <Edit3 className="w-5 h-5 text-gray-500 mr-3" />
                <span className="text-gray-900">Edit Profile</span>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-xl"
            >
              <div className="flex items-center">
                <Settings className="w-5 h-5 text-gray-500 mr-3" />
                <span className="text-gray-900">Preferences</span>
              </div>
            </Button>

            <Button
              variant="ghost"
              className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-xl"
            >
              <div className="flex items-center">
                <Shield className="w-5 h-5 text-gray-500 mr-3" />
                <span className="text-gray-900">Privacy & Safety</span>
              </div>
            </Button>

            <Button
              variant="ghost"
              onClick={handleLogout}
              className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-xl text-red-600"
            >
              <div className="flex items-center">
                <LogOut className="w-5 h-5 mr-3" />
                <span>Log Out</span>
              </div>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
