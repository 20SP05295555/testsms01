import { useState } from "react";
import { SmsMessage } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Copy, Download, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MessageTableProps {
  messages: SmsMessage[];
  total: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onViewMessage: (message: SmsMessage) => void;
  isLoading: boolean;
}

export function MessageTable({
  messages,
  total,
  currentPage,
  totalPages,
  onPageChange,
  onRefresh,
  onViewMessage,
  isLoading,
}: MessageTableProps) {
  const { toast } = useToast();

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(date));
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(date));
  };

  const formatPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    const match = cleaned.match(/^1?(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `+1 (${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phone;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'processed':
        return 'bg-green-100 text-green-800 hover:bg-green-200';
      case 'processing':
        return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
      case 'failed':
        return 'bg-red-100 text-red-800 hover:bg-red-200';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-200';
    }
  };

  const copyMessage = async (message: SmsMessage) => {
    try {
      await navigator.clipboard.writeText(message.body);
      toast({
        title: "Copied to clipboard",
        description: "Message content has been copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy message to clipboard",
        variant: "destructive",
      });
    }
  };

  const exportMessages = () => {
    const csvContent = [
      "Timestamp,From,Message,Status,Carrier,Characters",
      ...messages.map(msg => 
        `"${msg.receivedAt}","${msg.from}","${msg.body.replace(/"/g, '""')}","${msg.status}","${msg.carrier || ''}","${msg.characterCount}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sms-messages-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export successful",
      description: "Messages have been exported to CSV",
    });
  };

  const startIndex = (currentPage - 1) * 25 + 1;
  const endIndex = Math.min(currentPage * 25, total);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">SMS Messages</h2>
            <p className="text-sm text-muted-foreground">
              Showing <span data-testid="text-displayed-count">{messages.length > 0 ? startIndex : 0}</span> to{" "}
              <span data-testid="text-end-index">{endIndex}</span> of{" "}
              <span data-testid="text-total-count">{total}</span> messages
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Button
              variant="secondary"
              onClick={exportMessages}
              disabled={messages.length === 0}
              data-testid="button-export"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button
              onClick={onRefresh}
              disabled={isLoading}
              data-testid="button-refresh"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="text-muted-foreground text-lg font-medium">No messages found</div>
              <div className="text-muted-foreground text-sm mt-2">
                {isLoading ? "Loading messages..." : "Try adjusting your filters or wait for new messages to arrive"}
              </div>
            </div>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-muted border-b border-border sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  From
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Message
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-card divide-y divide-border">
              {messages.map((message) => (
                <tr
                  key={message.id}
                  className="hover:bg-muted/50 transition-colors"
                  data-testid={`row-message-${message.id}`}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    <div data-testid={`text-timestamp-${message.id}`}>
                      <div className="font-medium">{formatDate(message.receivedAt)}</div>
                      <div className="text-xs">{formatTime(message.receivedAt)}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="font-mono text-foreground" data-testid={`text-from-${message.id}`}>
                      {formatPhoneNumber(message.from)}
                    </div>
                    <div className="text-xs text-muted-foreground" data-testid={`text-carrier-${message.id}`}>
                      {message.carrier || 'Unknown'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground max-w-md">
                    <div className="line-clamp-2" data-testid={`text-content-${message.id}`}>
                      {message.body}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1" data-testid={`text-char-count-${message.id}`}>
                      {message.characterCount} characters
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge
                      className={getStatusColor(message.status)}
                      data-testid={`badge-status-${message.id}`}
                    >
                      {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      className="text-primary hover:text-primary/80 mr-3"
                      onClick={() => onViewMessage(message)}
                      data-testid={`button-view-${message.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      className="text-muted-foreground hover:text-foreground"
                      onClick={() => copyMessage(message)}
                      data-testid={`button-copy-${message.id}`}
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 25 && (
        <div className="bg-card border-t border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing <span data-testid="text-start-index">{startIndex}</span> to{" "}
              <span data-testid="text-end-index-pagination">{endIndex}</span> of{" "}
              <span data-testid="text-total-messages">{total}</span> messages
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                data-testid="button-previous"
              >
                Previous
              </Button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const page = i + 1;
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => onPageChange(page)}
                    data-testid={`button-page-${page}`}
                  >
                    {page}
                  </Button>
                );
              })}
              {totalPages > 5 && (
                <>
                  <span className="px-2 text-sm text-muted-foreground">...</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(totalPages)}
                    data-testid={`button-page-${totalPages}`}
                  >
                    {totalPages}
                  </Button>
                </>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                data-testid="button-next"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
