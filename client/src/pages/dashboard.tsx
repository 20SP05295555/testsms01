import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SmsMessage } from "@shared/schema";
import { MessageFilters } from "@/components/message-filters";
import { MessageTable } from "@/components/message-table";
import { MessageModal } from "@/components/message-modal";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Settings } from "lucide-react";

interface FiltersState {
  searchQuery: string;
  phoneFilter: string;
  startDate: string;
  endDate: string;
  showReceived: boolean;
  showProcessed: boolean;
  showErrors: boolean;
}

export default function Dashboard() {
  const [filters, setFilters] = useState<FiltersState>({
    searchQuery: "",
    phoneFilter: "",
    startDate: "",
    endDate: "",
    showReceived: true,
    showProcessed: true,
    showErrors: false,
  });
  
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const queryClient = useQueryClient();
  const { isConnected, lastMessage } = useWebSocket();
  const { toast } = useToast();

  // Build query parameters
  const queryParams = new URLSearchParams();
  if (filters.searchQuery) queryParams.set('search', filters.searchQuery);
  if (filters.phoneFilter && filters.phoneFilter !== 'all') queryParams.set('phone', filters.phoneFilter);
  if (filters.startDate) queryParams.set('startDate', filters.startDate);
  if (filters.endDate) queryParams.set('endDate', filters.endDate);
  
  // Handle status filter
  const statuses = [];
  if (filters.showReceived) statuses.push('received');
  if (filters.showProcessed) statuses.push('processed');
  if (filters.showErrors) statuses.push('failed');
  if (statuses.length > 0 && statuses.length < 3) {
    queryParams.set('status', statuses.join(','));
  }
  
  queryParams.set('limit', '25');
  queryParams.set('offset', ((currentPage - 1) * 25).toString());

  // Fetch messages
  const { data: messagesData, isLoading, refetch } = useQuery({
    queryKey: ['/api/messages', queryParams.toString()],
    queryFn: async () => {
      const response = await fetch(`/api/messages?${queryParams.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch messages');
      return response.json() as Promise<{ messages: SmsMessage[]; total: number }>;
    },
  });

  // Fetch today's stats
  const { data: todayStats } = useQuery({
    queryKey: ['/api/stats/today'],
    queryFn: async () => {
      const response = await fetch('/api/stats/today');
      if (!response.ok) throw new Error('Failed to fetch stats');
      return response.json() as Promise<{
        todayReceived: number;
        uniqueSenders: number;
        successRate: number;
      }>;
    },
  });

  // Handle new message from WebSocket
  useEffect(() => {
    if (lastMessage) {
      // Show notification
      toast({
        title: "New SMS Received",
        description: `From ${lastMessage.from}`,
      });

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats/today'] });
    }
  }, [lastMessage, queryClient, toast]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const handleFiltersChange = (newFilters: FiltersState) => {
    setFilters(newFilters);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleRefresh = () => {
    refetch();
    queryClient.invalidateQueries({ queryKey: ['/api/stats/today'] });
  };

  const handleViewMessage = (message: SmsMessage) => {
    setSelectedMessage(message);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedMessage(null);
  };

  const messages = messagesData?.messages || [];
  const total = messagesData?.total || 0;
  const totalPages = Math.ceil(total / 25);
  const stats = todayStats || { todayReceived: 0, uniqueSenders: 0, successRate: 100 };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <MessageSquare className="text-primary-foreground text-sm" />
            </div>
            <h1 className="text-xl font-semibold text-foreground" data-testid="app-title">
              SignalWire SMS
            </h1>
          </div>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span data-testid="text-connection-status">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-muted-foreground" data-testid="text-message-count">
            {total.toLocaleString()} messages
          </div>
          <button className="p-2 hover:bg-muted rounded-md transition-colors" data-testid="button-settings">
            <Settings className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <MessageFilters
          onFiltersChange={handleFiltersChange}
          todayStats={stats}
          isConnected={isConnected}
        />

        {/* Message Table */}
        <MessageTable
          messages={messages}
          total={total}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onRefresh={handleRefresh}
          onViewMessage={handleViewMessage}
          isLoading={isLoading}
        />
      </div>

      {/* Message Modal */}
      <MessageModal
        message={selectedMessage}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
}
