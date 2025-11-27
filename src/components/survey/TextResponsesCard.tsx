import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface TextResponsesCardProps {
  title: string;
  responses: string[];
  maxVisible?: number;
}

export const TextResponsesCard = ({ title, responses, maxVisible = 5 }: TextResponsesCardProps) => {
  const [showAll, setShowAll] = useState(false);
  const validResponses = responses.filter(r => r && r.trim());
  const displayedResponses = showAll ? validResponses : validResponses.slice(0, maxVisible);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex justify-between items-center">
          <span>{title}</span>
          <Badge variant="secondary">{validResponses.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px]">
          <ul className="space-y-2">
            {displayedResponses.map((response, index) => (
              <li key={index} className="text-sm border-l-2 border-primary/30 pl-3 py-1">
                "{response}"
              </li>
            ))}
          </ul>
        </ScrollArea>
        {validResponses.length > maxVisible && (
          <Button 
            variant="ghost" 
            size="sm" 
            className="mt-3 w-full"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Ver menos" : `Ver todas (${validResponses.length})`}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
