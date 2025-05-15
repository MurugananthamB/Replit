import React from 'react';
import { Mechanic } from '@shared/schema';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star, Phone, MessageSquare, Clock, MapPin } from "lucide-react";
import { Progress } from '@/components/ui/progress';

type MechanicScoreDetails = {
  mechanicId: number;
  fullName: string;
  specialization: string;
  experience: number;
  rating: number | null;
  distance: number;
  eta: number;
  score: number;
  scoreBreakdown: {
    distance: number;
    rating: number;
    specialization: number;
    experience: number;
    responseTime: number;
  }
};

interface MechanicMatchingCardProps {
  mechanic: MechanicScoreDetails;
  isSelected?: boolean;
  onSelect?: () => void;
  onCall?: () => void;
  onMessage?: () => void;
}

const MechanicMatchingCard: React.FC<MechanicMatchingCardProps> = ({
  mechanic,
  isSelected = false,
  onSelect,
  onCall,
  onMessage
}) => {
  const nameInitials = mechanic.fullName
    .split(' ')
    .map(name => name[0])
    .join('')
    .toUpperCase();

  return (
    <Card className={`w-full max-w-md ${isSelected ? 'border-primary border-2' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12 bg-primary text-white">
            <AvatarFallback>{nameInitials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-lg">{mechanic.fullName}</CardTitle>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm">{mechanic.rating?.toFixed(1) || 'New'}</span>
              <Badge variant="outline" className="ml-2">{mechanic.specialization}</Badge>
              <Badge variant="outline">{mechanic.experience} yrs</Badge>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <Badge variant={isSelected ? "default" : "outline"} className="mb-1">
              {Math.round(mechanic.score * 100)}% Match
            </Badge>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-3 h-3 mr-1" />
              <span>{mechanic.distance.toFixed(1)} km</span>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Distance Score</span>
            <Progress value={mechanic.scoreBreakdown.distance * 100} className="w-24 h-2" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Rating Score</span>
            <Progress value={mechanic.scoreBreakdown.rating * 100} className="w-24 h-2" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Specialization Match</span>
            <Progress value={mechanic.scoreBreakdown.specialization * 100} className="w-24 h-2" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Experience Score</span>
            <Progress value={mechanic.scoreBreakdown.experience * 100} className="w-24 h-2" />
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Response Time Score</span>
            <Progress value={mechanic.scoreBreakdown.responseTime * 100} className="w-24 h-2" />
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-center bg-muted/30 py-2 rounded-md">
          <Clock className="w-4 h-4 mr-2 text-primary" />
          <span className="text-sm font-medium">
            Estimated arrival: {mechanic.eta < 60 ? 
              `${mechanic.eta} minutes` : 
              `${Math.floor(mechanic.eta / 60)}h ${mechanic.eta % 60}m`}
          </span>
        </div>
      </CardContent>
      
      <CardFooter className="flex gap-2">
        <Button 
          variant={isSelected ? "secondary" : "default"} 
          className="flex-1"
          onClick={onSelect}
        >
          {isSelected ? 'Selected' : 'Select Mechanic'}
        </Button>
        
        <Button variant="outline" size="icon" onClick={onCall}>
          <Phone className="h-4 w-4" />
        </Button>
        
        <Button variant="outline" size="icon" onClick={onMessage}>
          <MessageSquare className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default MechanicMatchingCard;