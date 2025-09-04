import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Search } from "lucide-react";

interface MessageFiltersProps {
  onFiltersChange: (filters: {
    searchQuery: string;
    phoneFilter: string;
    startDate: string;
    endDate: string;
    showReceived: boolean;
    showProcessed: boolean;
    showErrors: boolean;
  }) => void;
  todayStats: {
    todayReceived: number;
    uniqueSenders: number;
    successRate: number;
  };
  isConnected: boolean;
}

export function MessageFilters({ onFiltersChange, todayStats, isConnected }: MessageFiltersProps) {
  const [filters, setFilters] = useState({
    searchQuery: "",
    phoneFilter: "",
    startDate: "",
    endDate: "",
    showReceived: true,
    showProcessed: true,
    showErrors: false,
  });

  const updateFilters = (newFilters: Partial<typeof filters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters);
  };

  return (
    <div className="w-80 bg-card border-r border-border p-6 overflow-y-auto">
      <div className="space-y-6">
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Search & Filters</h2>
          
          <div className="relative">
            <Input
              type="text"
              placeholder="Search messages..."
              value={filters.searchQuery}
              onChange={(e) => updateFilters({ searchQuery: e.target.value })}
              className="pl-10"
              data-testid="input-search"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">Phone Number</Label>
            <Select value={filters.phoneFilter} onValueChange={(value) => updateFilters({ phoneFilter: value })}>
              <SelectTrigger data-testid="select-phone">
                <SelectValue placeholder="All numbers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All numbers</SelectItem>
                <SelectItem value="+1234567890">+1 (234) 567-8900</SelectItem>
                <SelectItem value="+1987654321">+1 (987) 654-3210</SelectItem>
                <SelectItem value="+1555123456">+1 (555) 123-4567</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">Date Range</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => updateFilters({ startDate: e.target.value })}
                className="text-sm"
                data-testid="input-start-date"
              />
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => updateFilters({ endDate: e.target.value })}
                className="text-sm"
                data-testid="input-end-date"
              />
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2 block">Message Status</Label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="showReceived"
                  checked={filters.showReceived}
                  onCheckedChange={(checked) => updateFilters({ showReceived: !!checked })}
                  data-testid="checkbox-received"
                />
                <Label htmlFor="showReceived" className="text-sm text-foreground">Received</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="showProcessed"
                  checked={filters.showProcessed}
                  onCheckedChange={(checked) => updateFilters({ showProcessed: !!checked })}
                  data-testid="checkbox-processed"
                />
                <Label htmlFor="showProcessed" className="text-sm text-foreground">Processed</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="showErrors"
                  checked={filters.showErrors}
                  onCheckedChange={(checked) => updateFilters({ showErrors: !!checked })}
                  data-testid="checkbox-errors"
                />
                <Label htmlFor="showErrors" className="text-sm text-foreground">Errors</Label>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Today's Activity</h2>
          <div className="grid grid-cols-1 gap-3">
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-2xl font-semibold text-foreground" data-testid="text-today-received">
                {todayStats.todayReceived}
              </div>
              <div className="text-sm text-muted-foreground">Messages Received</div>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-2xl font-semibold text-foreground" data-testid="text-unique-senders">
                {todayStats.uniqueSenders}
              </div>
              <div className="text-sm text-muted-foreground">Unique Senders</div>
            </div>
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-2xl font-semibold text-green-600" data-testid="text-success-rate">
                {todayStats.successRate}%
              </div>
              <div className="text-sm text-muted-foreground">Success Rate</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-medium text-foreground">Webhook Status</h2>
          <div className="bg-muted p-4 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Endpoint</span>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-xs ${isConnected ? 'text-green-600' : 'text-red-600'}`} data-testid="text-connection-status">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
            <div className="text-xs text-muted-foreground font-mono bg-background p-2 rounded border">
              {window.location.origin}/api/webhook/sms
            </div>
            <div className="text-xs text-muted-foreground mt-2">
              Last ping: <span data-testid="text-last-ping">Live connection</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
