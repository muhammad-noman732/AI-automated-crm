import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import React from "react";

interface DealColumnProps {
  stageLabel: string;
  isLoading: boolean;
  children: React.ReactNode;
}

const DealColumn: React.FC<DealColumnProps> = ({ stageLabel, isLoading, children }) => (
  <Card>
    <CardHeader>
      <CardTitle>{stageLabel}</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="space-y-4">
        {isLoading ? <div>Loading...</div> : children}
      </div>
    </CardContent>
  </Card>
);

export default DealColumn; 